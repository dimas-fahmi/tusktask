export function tgm_bot_alert({
  title,
  description,
  fileName,
}: {
  title: string;
  description: string;
  fileName: string;
}) {
  return `
<b>🚨 ${title}!</b>

${description}

━━━━━━━━━━━━━━━━━━

🗃️ Filename: ${fileName}

━━━━━━━━━━━━━━━━━━

<i>📅 ${new Date().toLocaleString()}</i>
`;
}
