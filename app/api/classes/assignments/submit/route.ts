import { NextResponse } from "next/server";
import { connectDB } from "@/app/lib/mongodb";
import { verifySession } from "@/app/lib/auth/verifySession";
import ClassroomAssignment from "@/app/models/ClassroomAssignment";

export async function GET(req: Request) {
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
      return NextResponse.json(
        { error: "Assignment code is required" },
        { status: 400 }
      );
    }

    await connectDB();
    const assignment = await (ClassroomAssignment as any)
      .findOne({ code })
      .select("code title dueNote classNumber subject labId labTitle teacherName submissions")
      .lean();

    if (!assignment) {
      return NextResponse.json(
        { error: "Assignment code not found" },
        { status: 404 }
      );
    }

    const mine = Array.isArray(assignment.submissions)
      ? assignment.submissions.find(
          (s: any) => String(s.studentUserId) === String(session.userId)
        ) || null
      : null;

    // Return ONLY safe assignment header + current student's own submission (never leak peer PII)
    return NextResponse.json({
      assignment: {
        code: assignment.code,
        title: assignment.title,
        dueNote: assignment.dueNote,
        classNumber: assignment.classNumber,
        subject: assignment.subject,
        labId: assignment.labId,
        labTitle: assignment.labTitle,
        teacherName: assignment.teacherName,
      },
      mySubmission: mine
        ? {
            rollNumber: mine.rollNumber,
            quizScore: mine.quizScore,
            quizTotal: mine.quizTotal,
            observations: mine.observations,
            conclusion: mine.conclusion,
            status: mine.status,
            teacherFeedback: mine.teacherFeedback,
            submittedAt: mine.submittedAt,
            updatedAt: mine.updatedAt,
          }
        : null,
    });
  } catch (err) {
    console.error("Assignment lookup GET error:", err);
    return NextResponse.json(
      { error: "Failed to check assignment details" },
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
    const code = String(body?.assignmentCode || body?.code || "").trim().toUpperCase();
    if (!code) {
      return NextResponse.json(
        { error: "assignmentCode is required" },
        { status: 400 }
      );
    }

    const rollNumber = String(body?.rollNumber || "").trim().slice(0, 80);
    const observations = String(body?.observations || "").trim().slice(0, 4000);
    const conclusion = String(body?.conclusion || "").trim().slice(0, 2000);
    const telemetrySummary = String(body?.telemetrySummary || "").trim().slice(0, 2000);
    const rawScore = body?.quizScore;
    const rawTotal = body?.quizTotal;
    const quizScore =
      typeof rawScore === "number" && Number.isFinite(rawScore) ? rawScore : null;
    const quizTotal =
      typeof rawTotal === "number" && Number.isFinite(rawTotal) ? rawTotal : null;

    await connectDB();

    const now = new Date();
    const studentName = session.user?.name || session.user?.username || "Student";
    const studentUsername = session.user?.username || "";
    const studentEmail = session.user?.email || "";

    // Try atomic update if the student already submitted previously
    const existingUpdated = await (ClassroomAssignment as any).findOneAndUpdate(
      {
        code,
        "submissions.studentUserId": session.userId,
      },
      {
        $set: {
          "submissions.$.studentName": studentName,
          "submissions.$.studentUsername": studentUsername,
          "submissions.$.studentEmail": studentEmail,
          "submissions.$.rollNumber": rollNumber,
          "submissions.$.quizScore": quizScore,
          "submissions.$.quizTotal": quizTotal,
          "submissions.$.observations": observations,
          "submissions.$.conclusion": conclusion,
          "submissions.$.telemetrySummary": telemetrySummary,
          "submissions.$.updatedAt": now,
        },
      },
      { new: true }
    );

    if (existingUpdated) {
      return NextResponse.json({
        success: true,
        updated: true,
        assignmentTitle: existingUpdated.title,
        labTitle: existingUpdated.labTitle,
        submittedAt: now,
      });
    }

    // Otherwise push a new submission entry atomically (capped safety check)
    const pushed = await (ClassroomAssignment as any).findOneAndUpdate(
      { code },
      {
        $push: {
          submissions: {
            studentUserId: session.userId,
            studentName,
            studentUsername,
            studentEmail,
            rollNumber,
            quizScore,
            quizTotal,
            observations,
            conclusion,
            telemetrySummary,
            status: "submitted",
            teacherFeedback: "",
            submittedAt: now,
            updatedAt: now,
          },
        },
      },
      { new: true }
    );

    if (!pushed) {
      return NextResponse.json(
        { error: "Assignment code not found. Verify the link with your teacher." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      updated: false,
      assignmentTitle: pushed.title,
      labTitle: pushed.labTitle,
      submittedAt: now,
    });
  } catch (err) {
    console.error("Assignment submit POST error:", err);
    return NextResponse.json(
      { error: "Failed to submit practical report to classroom assignment" },
      { status: 500 }
    );
  }
}
