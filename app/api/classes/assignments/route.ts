import crypto from "crypto";
import { NextResponse } from "next/server";
import { connectDB } from "@/app/lib/mongodb";
import { verifySession } from "@/app/lib/auth/verifySession";
import { getLabById } from "@/app/lib/labs";
import ClassroomAssignment from "@/app/models/ClassroomAssignment";

const SUBJECT_PREFIX: Record<string, string> = {
  physics: "PHY",
  chemistry: "CHM",
  biology: "BIO",
  mathematics: "MTH",
  "computer-science": "CS",
};

function generateAssignmentCode(subject: string): string {
  const prefix = SUBJECT_PREFIX[subject] || "LAB";
  const suffix = crypto.randomBytes(3).toString("hex").toUpperCase().slice(0, 5);
  return `OL-${prefix}-${suffix}`;
}

export async function GET(req: Request) {
  try {
    const session = await verifySession(req);
    if (!session.authorized || !session.userId) {
      return NextResponse.json(
        { error: session.error || "Authentication required" },
        { status: session.status || 401 }
      );
    }

    await connectDB();
    const { searchParams } = new URL(req.url);
    const code = (searchParams.get("code") || "").trim().toUpperCase();

    if (code) {
      // Strict IDOR protection: only the creating teacher can inspect student submissions
      const assignment = await (ClassroomAssignment as any)
        .findOne({ code, teacherUserId: session.userId })
        .lean();

      if (!assignment) {
        return NextResponse.json(
          { error: "Tracked assignment not found for your account" },
          { status: 404 }
        );
      }

      return NextResponse.json({ assignment });
    }

    const list = await (ClassroomAssignment as any)
      .find({ teacherUserId: session.userId })
      .sort({ createdAt: -1 })
      .limit(50)
      .lean();

    const assignments = list.map((a: any) => ({
      _id: String(a._id),
      code: a.code,
      title: a.title,
      dueNote: a.dueNote,
      classNumber: a.classNumber,
      subject: a.subject,
      labId: a.labId,
      labTitle: a.labTitle,
      submissionCount: Array.isArray(a.submissions) ? a.submissions.length : 0,
      reviewedCount: Array.isArray(a.submissions)
        ? a.submissions.filter((s: any) => s.status === "reviewed").length
        : 0,
      submissions: Array.isArray(a.submissions) ? a.submissions : [],
      createdAt: a.createdAt,
    }));

    return NextResponse.json({ assignments });
  } catch (err) {
    console.error("Classroom assignments GET error:", err);
    return NextResponse.json(
      { error: "Failed to load classroom assignments" },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const session = await verifySession(req, { checkDb: true });
    if (!session.authorized || !session.userId) {
      return NextResponse.json(
        { error: session.error || "Authentication required" },
        { status: session.status || 401 }
      );
    }

    const body = await req.json().catch(() => ({}));
    const rawTitle = String(body?.title || "").trim().slice(0, 140);
    const dueNote = String(body?.dueNote || "").trim().slice(0, 240);
    const classNumber = Number(body?.classNumber);
    const subject = String(body?.subject || "").trim().toLowerCase();
    const labId = String(body?.labId || "").trim().replace(/^\/+/, "");
    const fallbackLabTitle = String(body?.labTitle || "").trim().slice(0, 120);

    if (!rawTitle) {
      return NextResponse.json(
        { error: "Assignment title is required" },
        { status: 400 }
      );
    }
    if (!Number.isInteger(classNumber) || classNumber < 6 || classNumber > 12) {
      return NextResponse.json(
        { error: "Class level must be between 6 and 12" },
        { status: 400 }
      );
    }
    if (!labId) {
      return NextResponse.json(
        { error: "Valid labId is required" },
        { status: 400 }
      );
    }

    const labMeta = getLabById(labId);
    const labTitle = labMeta?.name || fallbackLabTitle || labId;

    await connectDB();

    let code = generateAssignmentCode(subject);
    for (let attempt = 0; attempt < 4; attempt++) {
      const exists = await (ClassroomAssignment as any)
        .findOne({ code })
        .select("_id")
        .lean();
      if (!exists) break;
      code = generateAssignmentCode(subject);
    }

    const created = await (ClassroomAssignment as any).create({
      code,
      teacherUserId: session.userId,
      teacherName: session.user?.name || session.user?.username || "Educator",
      teacherEmail: session.user?.email || "",
      title: rawTitle,
      dueNote,
      classNumber,
      subject: subject || labMeta?.subject || "physics",
      labId,
      labTitle,
      submissions: [],
    });

    const note = [rawTitle, dueNote].filter(Boolean).join(" · ");
    const qs = new URLSearchParams({
      class: String(classNumber),
      assignment: note,
      assignmentCode: created.code,
    });
    const shareUrl = `https://www.openlabs.org.in/labs/${labId}?${qs.toString()}`;
    const slug = labId.replace(/\//g, "--");
    const embedHtml = `<iframe src="https://www.openlabs.org.in/embed/${slug}?class=${classNumber}&assignmentCode=${created.code}" width="100%" height="680" title="${labTitle} (Class ${classNumber})" allow="clipboard-write" style="border:0;border-radius:16px;"></iframe>`;

    return NextResponse.json(
      {
        assignment: {
          _id: String(created._id),
          code: created.code,
          title: created.title,
          dueNote: created.dueNote,
          classNumber: created.classNumber,
          subject: created.subject,
          labId: created.labId,
          labTitle: created.labTitle,
          submissionCount: 0,
          reviewedCount: 0,
          submissions: [],
          createdAt: created.createdAt,
        },
        shareUrl,
        embedHtml,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Classroom assignment POST error:", err);
    return NextResponse.json(
      { error: "Failed to create tracked classroom assignment" },
      { status: 500 }
    );
  }
}

export async function PATCH(req: Request) {
  try {
    const session = await verifySession(req);
    if (!session.authorized || !session.userId) {
      return NextResponse.json(
        { error: session.error || "Authentication required" },
        { status: session.status || 401 }
      );
    }

    const body = await req.json().catch(() => ({}));
    const code = String(body?.code || "").trim().toUpperCase();
    const studentUserId = String(body?.studentUserId || "").trim();
    const status = body?.status === "reviewed" ? "reviewed" : "submitted";
    const teacherFeedback = String(body?.teacherFeedback || "").trim().slice(0, 500);

    if (!code || !studentUserId) {
      return NextResponse.json(
        { error: "Assignment code and studentUserId are required" },
        { status: 400 }
      );
    }

    await connectDB();

    const updated = await (ClassroomAssignment as any).findOneAndUpdate(
      {
        code,
        teacherUserId: session.userId,
        "submissions.studentUserId": studentUserId,
      },
      {
        $set: {
          "submissions.$.status": status,
          "submissions.$.teacherFeedback": teacherFeedback,
          "submissions.$.updatedAt": new Date(),
        },
      },
      { new: true }
    ).lean();

    if (!updated) {
      return NextResponse.json(
        { error: "Submission not found for your assignment" },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, assignment: updated });
  } catch (err) {
    console.error("Classroom assignment PATCH error:", err);
    return NextResponse.json(
      { error: "Failed to update submission review" },
      { status: 500 }
    );
  }
}

export async function DELETE(req: Request) {
  try {
    const session = await verifySession(req);
    if (!session.authorized || !session.userId) {
      return NextResponse.json(
        { error: session.error || "Authentication required" },
        { status: session.status || 401 }
      );
    }

    const { searchParams } = new URL(req.url);
    const code = (searchParams.get("code") || "").trim().toUpperCase();
    if (!code) {
      return NextResponse.json({ error: "Assignment code required" }, { status: 400 });
    }

    await connectDB();
    const deleted = await (ClassroomAssignment as any).findOneAndDelete({
      code,
      teacherUserId: session.userId,
    });

    if (!deleted) {
      return NextResponse.json(
        { error: "Assignment not found for your account" },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, deletedCode: code });
  } catch (err) {
    console.error("Classroom assignment DELETE error:", err);
    return NextResponse.json(
      { error: "Failed to delete assignment" },
      { status: 500 }
    );
  }
}
