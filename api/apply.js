const fs = require("fs");
const { formidable } = require("formidable");
const nodemailer = require("nodemailer");

const MAX_BYTES = 4 * 1024 * 1024;

function first(value) {
  return (Array.isArray(value) ? value[0] : value) || "";
}

async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ success: false, error: "Method not allowed." });
  }

  const form = formidable({
    maxFileSize: MAX_BYTES,
    filter: (part) => part.name !== "resume" || part.mimetype === "application/pdf",
  });

  let fields, files;
  try {
    [fields, files] = await form.parse(req);
  } catch (err) {
    return res.status(400).json({
      success: false,
      error: "Upload rejected — resume must be a PDF under 4MB.",
    });
  }

  const name = first(fields.name).trim();
  const email = first(fields.email).trim();
  const school = first(fields.school).trim();
  const major = first(fields.major).trim();
  const recruitingFor = first(fields.recruiting_for).trim();
  const message = first(fields.message).trim();
  const resumeFile = Array.isArray(files.resume) ? files.resume[0] : files.resume;

  if (!name || !email || !school || !major || !recruitingFor || !resumeFile) {
    return res.status(400).json({
      success: false,
      error: "Please fill out all required fields and attach a resume.",
    });
  }

  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST || "smtp.gmail.com",
    port: Number(process.env.SMTP_PORT) || 587,
    secure: false,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });

  try {
    await transporter.sendMail({
      from: `"Forge Applications" <${process.env.SMTP_USER}>`,
      to: process.env.NOTIFY_EMAIL || process.env.SMTP_USER,
      replyTo: email,
      subject: `New application: ${name} (${school})`,
      text: [
        `Name: ${name}`,
        `Email: ${email}`,
        `School & Year: ${school}`,
        `Major: ${major}`,
        `Recruiting for: ${recruitingFor}`,
        "",
        "Message:",
        message || "(none provided)",
      ].join("\n"),
      attachments: [
        {
          filename: resumeFile.originalFilename || "resume.pdf",
          content: fs.createReadStream(resumeFile.filepath),
        },
      ],
    });
  } catch (err) {
    console.error("Failed to send application email", err);
    return res.status(500).json({
      success: false,
      error: "Failed to submit application. Please try again or email us directly.",
    });
  }

  return res.status(200).json({ success: true });
}

handler.config = {
  api: {
    bodyParser: false,
  },
};

module.exports = handler;
