import { NextRequest, NextResponse } from "next/server";
import nodemailer from "nodemailer";
import { buildEmailHtml, EMAIL_SUBJECT } from "@/lib/emailTemplate";

export interface SendEmailPayload {
  smtp: {
    host: string;
    port: number;
    secure: boolean;
    user: string;
    pass: string;
  };
  from: string;
  to: string;
  username: string;
  avatarUrl?: string;
  actionUrl: string;
}

export async function POST(req: NextRequest) {
  let body: SendEmailPayload;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const { smtp, from, to, username, avatarUrl, actionUrl } = body;

  if (!smtp?.host || !smtp?.port || !smtp?.user || !smtp?.pass || !from || !to || !username || !actionUrl) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
  }

  const transporter = nodemailer.createTransport({
    host: smtp.host,
    port: smtp.port,
    secure: smtp.secure,
    auth: { user: smtp.user, pass: smtp.pass },
  });

  try {
    await transporter.verify();
  } catch (err) {
    return NextResponse.json(
      { error: "SMTP connection failed", detail: String(err) },
      { status: 502 }
    );
  }

  const html = buildEmailHtml({ username, avatarUrl, actionUrl });

  try {
    const info = await transporter.sendMail({
      from,
      to,
      subject: EMAIL_SUBJECT,
      html,
    });
    return NextResponse.json({ success: true, messageId: info.messageId });
  } catch (err) {
    return NextResponse.json(
      { error: "Failed to send email", detail: String(err) },
      { status: 500 }
    );
  }
}
