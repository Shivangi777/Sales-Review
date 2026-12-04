// Reference copies of the four call scripts used for scoring (from the team's PDFs).
// `crit` lists which scoring sections (0-based index into CRITERIA) each script feeds.

export type ScriptBlock = { heading: string; note?: string; lines: string[] };
export type ScriptDoc = { id: string; title: string; file: string; when: string; crit: number[]; blocks: ScriptBlock[] };

export const SCRIPTS: ScriptDoc[] = [
  {
    id: 'triage',
    title: 'Triage Notes (template)',
    file: 'NEW_TEMPLATE_Triage_Notes.pdf',
    when: 'The first discovery / 30-day-trial call with a new lead.',
    crit: [0, 1, 2, 4],
    blocks: [
      {
        heading: 'Opener: set the frame',
        lines: [
          'How can I help?',
          'This call is set for 20 minutes so I can see what you do and whether I believe we can help you in any way.',
          'I’ll give a high-level overview of what we do, but the main thing is making sure we don’t waste your time or ours.',
          'If I believe we can help, I’ll set up a call with you and the CEO, send him all your information, and he’ll present a custom plan of action so you can decide how to move forward.',
          'Does that sound good?',
        ],
      },
      {
        heading: 'Discovery questions',
        lines: [
          'Who do you serve and what do you do? Give me a high-level overview.',
          'Where are you now (monthly revenue)?',
          'What is your target monthly revenue in the next 3–6 months?',
          'What is your cost per acquisition and lifetime value on average?',
          'What are you currently doing to get more clients?',
          'Why do you feel those systems aren’t working as well as you’d like?',
        ],
      },
      {
        heading: 'Summary',
        note: 'Go back through it with them to confirm, and ask if you missed anything.',
        lines: [],
      },
      {
        heading: 'Competition and history',
        lines: [
          'Outside of today, are you talking to anyone else to help you?',
          'If yes: how many conversations have you had so far, and what stopped you going forward with them?',
          'What have you tried in the past, if anything?',
          'What’s stopping you from doing it again to get to your goal?',
        ],
      },
      {
        heading: 'Qualified: book the plan call',
        lines: [
          'Thank you for explaining everything. I feel very confident our team can help you get to your goal.',
          'I want to get you booked in with the CEO in the next couple of days. He’ll collect data from similar offers we’ve worked on and present a custom plan with everything you need to decide.',
          'Send the calendar link on the call, make sure they book while you’re on the call, and confirm the booking has come through before ending.',
          'Before we go, do you use WhatsApp? (If not, iMessage?) Take their number, text them, and make a group chat with the CEO and the prospect.',
          'If they have neither or refuse: the CEO will send the content and data by text or email.',
          'Confirm the call again: ask them to accept the calendar invitation now so the slot isn’t taken.',
        ],
      },
      {
        heading: 'Follow-up message (always send as 2 messages)',
        lines: [
          'Message 1: Hey NAME, great speaking with you earlier! I’ve looped you in with the CEO here too.',
          'Message 2: To get the most out of the call, please watch the linked content on how we’ve helped scale other businesses before your call. Any questions in the meantime, just ask.',
        ],
      },
    ],
  },
  {
    id: 'appointments',
    title: 'New Appointments [IMPORTANT]',
    file: 'NEW_Appointments_IMPORTANT.pdf',
    when: 'As soon as a new appointment is booked, before it happens. Used to judge no-show follow-up.',
    crit: [5],
    blocks: [
      {
        heading: 'Why',
        lines: [
          'Leads are booking with several other offers. The business with the most authentic, personalised approach wins.',
          'AI and automations already do a lot of this; adding these steps is the difference between good and amazing results.',
        ],
      },
      {
        heading: 'Step 1: call to confirm attendance (inside GoHighLevel)',
        note: 'Always call twice to make sure the call goes through.',
        lines: [
          'Hi FIRST NAME? It’s YOUR NAME. You just booked a time to speak with me at TIME.',
          'I also wanted you to know I’m a real person, not an AI robot.',
          'Can you see the text and email with the appointment time and meeting link in your calendar?',
          'Great. I called out of the blue, so I want to respect your time. I look forward to meeting you at TIME. Any questions before then, reply to the email or text I just sent.',
          'Answer any questions about the offer, but NEVER tell them the price: you need to learn more about them on the call first.',
        ],
      },
      {
        heading: 'If they don’t answer',
        lines: [
          'Leave a voicemail: you booked TIME to learn about OFFER; I don’t want to waste your time, just confirming you can see the meeting link; please reply to my last email to confirm.',
          'Immediately after, send an SMS (plus WhatsApp and iMessage) with the same message asking them to reply “CONFIRM”. P.S.: there’s a lot of interest and limited spaces.',
          'No response: call, text, WhatsApp and iMessage again 24 hours before the appointment, asking them to reply “YES” to lock in the time, or we’ll give it to someone else.',
          'All you need before the meeting is a YES or NO.',
        ],
      },
    ],
  },
  {
    id: 'objections',
    title: 'Objection Handling Framework (Simplified)',
    file: 'Objection_Handling_Framework_Simplified.pdf',
    when: 'Whenever the prospect hesitates on any call.',
    crit: [3],
    blocks: [
      {
        heading: '1. Stall / smokescreen (“think about it”)',
        lines: [
          'I understand. Before we take more time: do you believe what we offer can help you reach your goal?',
          'If yes: what specifically makes you confident about that?',
          'If unsure: you don’t seem certain. Is something about the process you think might not help?',
          'If hesitant but interested: if you truly believe this gets you there, what’s stopping you deciding now?',
          'Goal: uncover the real reason (fear, money or logistics).',
        ],
      },
      {
        heading: '2. Partner smokescreen',
        lines: [
          'Does your partner support your goal? What do you think they’d say about this?',
          'If defensive: you don’t always ask permission for smaller purchases, like a coffee, right? Or: when you’ve made a big purchase before, what was your partner’s biggest concern?',
          'Then: this could benefit you both. Are you ready to make this move, or do you need more time? Could you take a small first step today?',
        ],
      },
      {
        heading: '3. Money',
        lines: [
          'If money wasn’t an issue, would you go ahead?',
          'If yes: if you had the full amount today, would you move forward?',
          'If no or timing: is it just not having the full amount right now? Would a payment plan make it manageable?',
        ],
      },
      {
        heading: '4. Fear',
        lines: [
          'Of you (“can you get me there?”): you said this could help. What’s different about your situation when others have succeeded with this system?',
          'Of me (“what if it doesn’t work for me?”): the only way this won’t work is if you give up. We’re committed to working through every obstacle with you. Are you ready to commit?',
          'Of the past (burned before): what was different for the people who succeeded? It’s about ownership and follow-through. Ready to commit this time?',
          'Of the future (uncertain results): how will you know if you don’t try? If others with fewer resources made it, why not you?',
        ],
      },
      {
        heading: '5. Logistics (payment structure or start date)',
        lines: ['If we meet you halfway with a plan that fits your needs, are you ready to move forward?'],
      },
    ],
  },
  {
    id: 'posttriage',
    title: 'Post Triage [Before the Demo]',
    file: 'POST_TRIAGE_BEFORE_THE_DEMO.pdf',
    when: 'Between a qualified triage call and the demo / sales call.',
    crit: [4, 5],
    blocks: [
      {
        heading: 'Why',
        lines: [
          'The number one reason someone buys is TRUST. This keeps qualified appointments warm.',
          'Do it manually so you can personalise the message using what you learned on the triage call.',
        ],
      },
      {
        heading: 'Step 1: same day, message on WhatsApp / Instagram / Facebook / iMessage',
        note: 'The more channels you send on, the more likely they read it.',
        lines: [
          'Hey FIRST NAME, great talking with you today. Here’s some content to watch before we meet again on DAY: the client interview and live ad-account walkthroughs. Any questions, let me know!',
          'Answer offer questions on the phone, but NEVER give the price: everything is shared on the next call.',
        ],
      },
      {
        heading: 'If they don’t reply',
        lines: [
          'Morning of the call: looking forward to discussing everything today and showing you how I can get you to GOAL. Please watch the content above so we can hit the ground running.',
          'Still nothing: call via GoHighLevel and your personal number. Check they saw the content, confirm the time, and tell them the link is in their calendar and you’ll resend it just before.',
        ],
      },
    ],
  },
];
