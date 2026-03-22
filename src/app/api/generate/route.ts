import OpenAI from "openai";
import { NextRequest, NextResponse } from "next/server";
const client = new OpenAI({ baseURL: "https://api.deepseek.com/v1", apiKey: process.env.DEEPSEEK_API_KEY || "" });

export async function POST(req: NextRequest) {
  try {
    const { systemName, failureMode, procedureType, stakeholders, escalationContacts, incidentNotes } = await req.json();
    if (!systemName?.trim() || !failureMode?.trim()) {
      return NextResponse.json({ error: "System name and failure mode are required." }, { status: 400 });
    }
    const completion = await client.chat.completions.create({
      model: "deepseek-chat",
      messages: [
        { role: "system", content: `You are a Site Reliability Engineer (SRE) and DevOps expert specializing in incident response, runbook documentation, and operational procedures. Generate detailed, step-by-step runbooks for on-call engineers.` },
        {
          role: "user",
          content: `Generate a comprehensive operational runbook for:

**System Name:** ${systemName}
**Failure Mode / Procedure Type:** ${failureMode}
**Procedure Type:** ${procedureType || "Incident Response"}
**Key Stakeholders:** ${stakeholders || "Engineering, SRE, Product"}
**Escalation Contacts:** ${escalationContacts || "On-call engineer → Team Lead → VP Engineering"}
**Previous Incident Notes:** ${incidentNotes || "None provided"}

Generate a detailed runbook including:

## Runbook Overview
- System/component being addressed
- When this runbook should be used
- Prerequisites and required access
- Estimated time to complete

## Pre-Checks / Diagnosis
Before taking action:
1. [ ] Verify the issue is real — check monitoring/dashboards
2. [ ] Identify affected services and customers
3. [ ] Check recent deployments (was there a recent change?)
4. [ ] Review error logs and traces
5. [ ] Identify blast radius — who is affected?

## Severity Classification
| Severity | Impact | Response Time | Example |
- P0 / SEV-1: Full outage, all users affected
- P1 / SEV-2: Major feature degraded
- P2 / SEV-3: Partial degradation, workaround available
- P3 / SEV-4: Minor issue, no immediate user impact

## Step-by-Step Resolution Procedures
Numbered steps:
1. [ ] First step...
2. [ ] Second step...
Include specific commands, dashboards to check, config changes to make.

## Rollback Procedures
If the issue is caused by a recent deployment:
1. [ ] Identify the last known good version
2. [ ] Execute rollback command: [specific command]
3. [ ] Verify rollback success
4. [ ] Notify stakeholders

## Post-Incident Checklist
- [ ] Verify monitoring shows recovery
- [ ] Update status page
- [ ] Notify stakeholders (template below)
- [ ] Create incident ticket
- [ ] Schedule post-mortem (if SEV-1 or SEV-2)

## Communication Templates
### Internal Slack Alert
\`\`\`
🚨 [SEV-X] [System]: [Brief description]
Impact: [Who/what is affected]
Time: [Duration so far]
Owner: [@on-call engineer]
\`\`\`

### Customer-Facing Status Update
\`\`\`
We are investigating an issue affecting [service].
Affected: [what is impacted]
Next update in: [time]
\`\`\`

## Related Runbooks
Cross-reference to related procedures.

Format everything clearly with ### headers, checklists (☐), and code blocks.`,
        },
      ],
      max_tokens: 1500,
      temperature: 0.7,
    });
    const result = completion.choices[0]?.message?.content || "";
    return NextResponse.json({ result });
  } catch (error: unknown) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Generation failed." }, { status: 500 });
  }
}
