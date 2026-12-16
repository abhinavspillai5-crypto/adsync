// Public demo data. Everything here is fictional sample content that ships with the site:
// no real clients, people, prices or contact details, and nothing is fetched from a server.
// Visitors' changes live in memory only (see store.jsx) and vanish on reload.

export const TODAY = 'Wed, 11 Nov 2026'

export const TEAM = [
  { id: 'abhi', name: 'Abhi Nair', role: 'Agency Owner', team: 'Leadership', avatar: 'team-member-1', load: 64, email: 'abhi@adsync.demo', projects: 6 },
  { id: 'meera', name: 'Meera Iyer', role: 'Senior Designer', team: 'Designers', avatar: 'team-member-2', load: 96, email: 'meera@adsync.demo', projects: 5 },
  { id: 'rohan', name: 'Rohan Das', role: 'Designer', team: 'Designers', avatar: 'team-member-3', load: 88, email: 'rohan@adsync.demo', projects: 4 },
  { id: 'sara', name: 'Sara Thomas', role: 'Copywriter', team: 'Copywriters', avatar: 'team-member-4', load: 66, email: 'sara@adsync.demo', projects: 4 },
  { id: 'kabir', name: 'Kabir Shah', role: 'Campaign Manager', team: 'Campaign managers', avatar: 'team-member-5', load: 74, email: 'kabir@adsync.demo', projects: 5 },
  { id: 'nina', name: 'Nina Joseph', role: 'Account Manager', team: 'Account managers', avatar: 'team-member-6', load: 53, email: 'nina@adsync.demo', projects: 3 },
  { id: 'arjun', name: 'Arjun Menon', role: 'UX Designer', team: 'UX Designers', avatar: 'team-member-7', load: 48, email: 'arjun@adsync.demo', projects: 2 },
  { id: 'leah', name: 'Leah Varghese', role: 'Product Owner', team: 'Product Owners', avatar: 'avatar-a', load: 87, email: 'leah@adsync.demo', projects: 3 },
]

export const WORKLOAD = [
  { team: 'Designers', value: 92 },
  { team: 'copywriters', value: 66 },
  { team: 'Campaign managers', value: 74 },
  { team: 'Account managers', value: 53 },
  { team: 'UX Designers', value: 48 },
  { team: 'Product Owners', value: 87 },
]

export const CLIENTS = [
  { id: 'monsoon', name: 'Monsoon Apparel', industry: 'Fashion retail', city: 'Kochi', contact: 'Priya Raman', role: 'Head of Marketing', email: 'priya@monsoon.example', since: 'Mar 2025', retainer: 420000, health: 'On track', owner: 'nina', color: '#ffb36b' },
  { id: 'lumen', name: 'Lumen Skincare', industry: 'Beauty', city: 'Bengaluru', contact: 'Daniel Mathew', role: 'Brand Director', email: 'daniel@lumen.example', since: 'Jan 2026', retainer: 310000, health: 'Needs attention', owner: 'kabir', color: '#6e99ff' },
  { id: 'saffron', name: 'Saffron Kitchen', industry: 'Food & beverage', city: 'Mumbai', contact: 'Aisha Khan', role: 'Founder', email: 'aisha@saffron.example', since: 'Aug 2025', retainer: 185000, health: 'On track', owner: 'nina', color: '#faa4ff' },
  { id: 'kite', name: 'Kite Finance', industry: 'Fintech', city: 'Pune', contact: 'Vikram Rao', role: 'Growth Lead', email: 'vikram@kite.example', since: 'Jun 2026', retainer: 260000, health: 'At risk', owner: 'abhi', color: '#8f8bf6' },
  { id: 'northwind', name: 'Northwind Travel', industry: 'Travel', city: 'Chennai', contact: 'Ananya Pillai', role: 'Marketing Manager', email: 'ananya@northwind.example', since: 'Oct 2025', retainer: 150000, health: 'On track', owner: 'kabir', color: '#158961' },
  { id: 'brewhaus', name: 'Brewhaus Coffee', industry: 'Cafés', city: 'Hyderabad', contact: 'Tom George', role: 'Co-founder', email: 'tom@brewhaus.example', since: 'Feb 2026', retainer: 95000, health: 'On track', owner: 'nina', color: '#ff7700' },
]

export const PROJECTS = [
  { id: 'p-monsoon-launch', name: 'Monsoon Launch', client: 'monsoon', status: 'Live', due: '24 Nov 2026', start: '10 Oct 2026', progress: 25, budget: 640000, spent: 212000, lead: 'kabir', team: ['meera', 'sara', 'kabir'] },
  { id: 'p-festive', name: 'Festive Teaser', client: 'monsoon', status: 'In review', due: '20 Nov 2026', start: '28 Oct 2026', progress: 60, budget: 180000, spent: 104000, lead: 'meera', team: ['meera', 'rohan', 'sara'] },
  { id: 'p-lumen-report', name: 'Lumen Q4 Reporting', client: 'lumen', status: 'In progress', due: '12 Nov 2026', start: '01 Oct 2026', progress: 80, budget: 90000, spent: 71000, lead: 'nina', team: ['nina', 'kabir'] },
  { id: 'p-lumen-glow', name: 'Glow Serum Influencers', client: 'lumen', status: 'In review', due: '05 Dec 2026', start: '02 Nov 2026', progress: 35, budget: 360000, spent: 88000, lead: 'kabir', team: ['kabir', 'sara', 'arjun'] },
  { id: 'p-saffron-menu', name: 'Winter Menu Launch', client: 'saffron', status: 'Planning', due: '15 Dec 2026', start: '18 Nov 2026', progress: 10, budget: 140000, spent: 9000, lead: 'sara', team: ['sara', 'rohan'] },
  { id: 'p-kite-app', name: 'Kite App Onboarding Ads', client: 'kite', status: 'At risk', due: '18 Nov 2026', start: '15 Sep 2026', progress: 45, budget: 520000, spent: 398000, lead: 'abhi', team: ['abhi', 'arjun', 'leah'] },
  { id: 'p-northwind', name: 'Monsoon Getaways', client: 'northwind', status: 'Live', due: '30 Nov 2026', start: '20 Oct 2026', progress: 55, budget: 210000, spent: 117000, lead: 'kabir', team: ['kabir', 'rohan'] },
  { id: 'p-brewhaus', name: 'Brewhaus Brand Refresh', client: 'brewhaus', status: 'In progress', due: '08 Dec 2026', start: '25 Oct 2026', progress: 40, budget: 120000, spent: 46000, lead: 'meera', team: ['meera', 'arjun'] },
  { id: 'p-kite-brand', name: 'Kite Brand Guidelines', client: 'kite', status: 'Completed', due: '30 Oct 2026', start: '01 Sep 2026', progress: 100, budget: 160000, spent: 152000, lead: 'leah', team: ['leah', 'meera'] },
  { id: 'p-saffron-social', name: 'Saffron Always-on Social', client: 'saffron', status: 'Live', due: '31 Dec 2026', start: '01 Aug 2026', progress: 70, budget: 240000, spent: 168000, lead: 'sara', team: ['sara', 'rohan', 'kabir'] },
  { id: 'p-northwind-site', name: 'Northwind Landing Pages', client: 'northwind', status: 'Planning', due: '12 Jan 2027', start: '20 Nov 2026', progress: 5, budget: 110000, spent: 0, lead: 'arjun', team: ['arjun'] },
  { id: 'p-lumen-pack', name: 'Lumen Packaging Shoot', client: 'lumen', status: 'Completed', due: '22 Oct 2026', start: '01 Oct 2026', progress: 100, budget: 95000, spent: 91000, lead: 'rohan', team: ['rohan', 'meera'] },
]

export const CAMPAIGNS = [
  { id: 'c-monsoon-ig', name: 'Monsoon Launch', project: 'p-monsoon-launch', client: 'monsoon', channel: 'Instagram', status: 'Live', start: '10 Oct', end: '24 Nov', progress: 25, budget: 300000, spend: 74000, reach: 412000, clicks: 9800, ctr: 2.4, conversions: 612, roas: 3.1, next: 'Finalize hero banner set', nextDue: '28 Oct' },
  { id: 'c-monsoon-yt', name: 'Monsoon Launch', project: 'p-monsoon-launch', client: 'monsoon', channel: 'YouTube', status: 'In review', start: '15 Oct', end: '24 Nov', progress: 25, budget: 220000, spend: 51000, reach: 268000, clicks: 4100, ctr: 1.5, conversions: 205, roas: 2.2, next: 'Approve 15s cut-down', nextDue: '13 Nov' },
  { id: 'c-monsoon-meta', name: 'Monsoon Launch', project: 'p-monsoon-launch', client: 'monsoon', channel: 'Meta ads', status: 'In review', start: '18 Oct', end: '24 Nov', progress: 25, budget: 120000, spend: 22000, reach: 155000, clicks: 3600, ctr: 2.3, conversions: 140, roas: 2.6, next: 'Swap carousel card 3', nextDue: '14 Nov' },
  { id: 'c-festive', name: 'Festive Teaser', project: 'p-festive', client: 'monsoon', channel: 'Instagram Reels', status: 'Scheduled', start: '20 Nov', end: '05 Dec', progress: 0, budget: 150000, spend: 0, reach: 0, clicks: 0, ctr: 0, conversions: 0, roas: 0, next: 'Brief the festive script', nextDue: '12 Nov' },
  { id: 'c-lumen-glow', name: 'Glow Serum Creators', project: 'p-lumen-glow', client: 'lumen', channel: 'Instagram', status: 'Live', start: '02 Nov', end: '05 Dec', progress: 30, budget: 280000, spend: 61000, reach: 233000, clicks: 7200, ctr: 3.1, conversions: 488, roas: 3.8, next: 'Review influencer shortlist', nextDue: '13 Nov' },
  { id: 'c-kite-search', name: 'Kite App Installs', project: 'p-kite-app', client: 'kite', channel: 'Google Ads', status: 'At risk', start: '15 Sep', end: '18 Nov', progress: 70, budget: 400000, spend: 352000, reach: 510000, clicks: 15400, ctr: 3.0, conversions: 920, roas: 1.4, next: 'Cut low-intent keywords', nextDue: '12 Nov' },
  { id: 'c-northwind', name: 'Monsoon Getaways', project: 'p-northwind', client: 'northwind', channel: 'Meta ads', status: 'Live', start: '20 Oct', end: '30 Nov', progress: 55, budget: 160000, spend: 88000, reach: 301000, clicks: 6900, ctr: 2.3, conversions: 344, roas: 4.2, next: 'Refresh Kerala carousel', nextDue: '16 Nov' },
  { id: 'c-saffron', name: 'Winter Menu Teasers', project: 'p-saffron-social', client: 'saffron', channel: 'Instagram', status: 'Live', start: '01 Nov', end: '31 Dec', progress: 20, budget: 90000, spend: 17000, reach: 96000, clicks: 2800, ctr: 2.9, conversions: 410, roas: 5.1, next: 'Shoot dessert reels', nextDue: '19 Nov' },
]

// Campaigns featured on the dashboard home (one per client, mixed statuses).
export const HOME_CAMPAIGNS = ['c-monsoon-ig', 'c-lumen-glow', 'c-kite-search']

const RAW_TASKS = [
  { id: 't1', campaign: 'c-monsoon-ig', relay: true, doneBy: [], notes: [{ by: 'meera', text: 'Crops for feed and stories are ready for review.' }], desc: 'Final sign-off on the hero banner before it goes to the client. Each person checks their part in turn: design, copy, campaign fit, then the final approval.', title: 'Approve Monsoon hero banner', project: 'p-monsoon-launch', due: 'Today · 11 Nov 2026', dueKey: 0, priority: 'High', status: 'To do', people: ['meera', 'rohan', 'sara', 'kabir'] },
  { id: 't2', title: 'Send Q4 report to Lumen', project: 'p-lumen-report', due: 'Tomorrow · 12 Nov 2026', dueKey: 1, priority: 'High', status: 'In progress', people: ['nina', 'kabir'] },
  { id: 't3', campaign: 'c-festive', relay: true, doneBy: ['sara'], notes: [], desc: 'Turn the festive idea into a script the whole team can work from. Sara drafts it, Meera adds the visual notes, Rohan marks the frames.', title: 'Brief the festive script', project: 'p-festive', due: 'Thu, 12 Nov 2026', dueKey: 1, priority: 'Medium', status: 'In progress', people: ['sara', 'meera', 'rohan'] },
  { id: 't4', title: 'Review influencer shortlist', project: 'p-lumen-glow', due: 'Fri, 13 Nov 2026', dueKey: 2, priority: 'Medium', status: 'To do', people: ['kabir', 'arjun'] },
  { id: 't5', title: 'Cut low-intent keywords', project: 'p-kite-app', due: 'Thu, 12 Nov 2026', dueKey: 1, priority: 'High', status: 'To do', people: ['abhi', 'leah'] },
  { id: 't6', title: 'Design winter menu carousel', project: 'p-saffron-menu', due: 'Mon, 16 Nov 2026', dueKey: 5, priority: 'Low', status: 'To do', people: ['rohan'] },
  { id: 't7', title: 'Refresh Kerala carousel', project: 'p-northwind', due: 'Mon, 16 Nov 2026', dueKey: 5, priority: 'Medium', status: 'In progress', people: ['kabir', 'rohan'] },
  { id: 't8', title: 'Logo lockups for Brewhaus', project: 'p-brewhaus', due: 'Wed, 18 Nov 2026', dueKey: 7, priority: 'Medium', status: 'In review', people: ['meera', 'arjun'] },
  { id: 't9', title: 'Story set captions', project: 'p-monsoon-launch', due: 'Tue, 10 Nov 2026', dueKey: -1, priority: 'Low', status: 'Done', people: ['sara'] },
  { id: 't11', title: 'Share Lumen packaging files', project: 'p-lumen-report', due: 'Tue, 10 Nov 2026', dueKey: -1, priority: 'High', status: 'In progress', people: ['nina'] },
  { id: 't10', title: 'Kite onboarding wireframes', project: 'p-kite-app', due: 'Mon, 09 Nov 2026', dueKey: -2, priority: 'Medium', status: 'Done', people: ['arjun', 'leah'] },
  { id: 't12', title: 'Write the festive script', project: 'p-festive', due: 'Tue, 10 Nov 2026', dueKey: -1, priority: 'High', status: 'In progress', people: ['sara'], chain: 'Festive launch' },
  { id: 't13', title: 'Design festive creatives', project: 'p-festive', due: 'Wed, 18 Nov 2026', dueKey: 7, priority: 'High', status: 'To do', people: ['rohan'], after: 't12', chain: 'Festive launch' },
  { id: 't14', title: 'Edit teaser reels', project: 'p-festive', due: 'Mon, 23 Nov 2026', dueKey: 12, priority: 'Medium', status: 'To do', people: ['meera'], after: 't13', chain: 'Festive launch' },
  { id: 't15', title: 'Client review and sign-off', project: 'p-festive', due: 'Fri, 27 Nov 2026', dueKey: 16, priority: 'Medium', status: 'To do', people: [], client: true, reminders: [], after: 't14', chain: 'Festive launch' },
  { id: 't16', title: 'Schedule and launch the ads', project: 'p-festive', due: 'Mon, 30 Nov 2026', dueKey: 19, priority: 'High', status: 'To do', people: ['abhi'], after: 't15', chain: 'Festive launch' },
  { id: 't17', title: 'Deliver the Q4 report draft', project: 'p-lumen-report', due: 'Fri, 06 Nov 2026', dueKey: -5, priority: 'High', status: 'Done', people: ['nina'], chain: 'Q4 report' },
  { id: 't18', title: 'Feedback on the Q4 draft', project: 'p-lumen-report', due: 'Mon, 09 Nov 2026', dueKey: -2, priority: 'High', status: 'In progress', people: [], client: true, after: 't17', chain: 'Q4 report', reminders: [{ n: 1, day: '09 Nov' }], notes: [], desc: 'We are waiting for Lumen to read the draft and send their comments.' },
  { id: 't19', title: 'Apply the feedback and finalise', project: 'p-lumen-report', due: 'Fri, 13 Nov 2026', dueKey: 2, priority: 'High', status: 'To do', people: ['kabir'], after: 't18', chain: 'Q4 report' },
  { id: 't20', title: 'Send the final report and invoice', project: 'p-lumen-report', due: 'Mon, 16 Nov 2026', dueKey: 5, priority: 'Medium', status: 'To do', people: ['nina'], after: 't19', chain: 'Q4 report' },
]
// Every task with a team of two or more works as a chain by default: one person after another, in the order listed.
// People ahead of the current status are marked finished (Done = everyone, To do = nobody, otherwise the first person).
export const TASKS = RAW_TASKS.map((t) => {
  if (t.relay !== undefined || t.client || t.people.length < 2) return t
  const doneBy = t.status === 'Done' ? [...t.people] : t.status === 'To do' ? [] : [t.people[0]]
  return { ...t, relay: true, doneBy }
})

export const APPROVALS = [
  { id: 'a1', title: 'Monsoon Hero Banner', kind: 'Ad Banner', version: 'v1', project: 'p-monsoon-launch', client: 'monsoon', requested: '30 Oct', from: 'meera', stage: 'Client review', note: 'Final crop for Instagram feed and stories.' },
  { id: 'a2', title: 'Story Set - Monsoon', kind: 'Social post', version: 'v2', project: 'p-monsoon-launch', client: 'monsoon', requested: '29 Oct', from: 'rohan', stage: 'Client review', note: 'Five frames, swipe-up on the last.' },
  { id: 'a3', title: 'Brand Pattern Kit', kind: 'Brand asset', version: 'v3', project: 'p-brewhaus', client: 'brewhaus', requested: '28 Oct', from: 'meera', stage: 'Internal review', note: 'Pattern tiles in three colourways.' },
  { id: 'a4', title: 'Glow Serum creator brief', kind: 'Brief', version: 'v1', project: 'p-lumen-glow', client: 'lumen', requested: '09 Nov', from: 'kabir', stage: 'Client review', note: 'Talking points and do / don’t list for creators.' },
  { id: 'a5', title: 'Kite search ad copy', kind: 'Ad copy', version: 'v4', project: 'p-kite-app', client: 'kite', requested: '10 Nov', from: 'sara', stage: 'Internal review', note: 'Twelve headlines, four descriptions.' },
]

export const ASSETS = [
  { id: 'as1', title: 'Monsoon Hero Banner', kind: 'Ad Banner', version: 'v1', date: '30 Oct', status: 'Approved', client: 'monsoon', tone: '#ffb36b' },
  { id: 'as2', title: 'Story Set - Monsoon', kind: 'Social post', version: 'v2', date: '29 Oct', status: 'Client review', client: 'monsoon', tone: '#ffb36b' },
  { id: 'as3', title: 'Brand Pattern Kit', kind: 'Brand asset', version: 'v3', date: '28 Oct', status: 'In review', client: 'brewhaus', tone: '#d5dffd' },
  { id: 'as4', title: 'Glow Serum Lookbook', kind: 'Photography', version: 'v1', date: '07 Nov', status: 'Approved', client: 'lumen', tone: '#e9e4ff' },
  { id: 'as5', title: 'Kite Install Video 15s', kind: 'Video', version: 'v2', date: '05 Nov', status: 'In review', client: 'kite', tone: '#e3ddff' },
  { id: 'as6', title: 'Winter Menu Reels', kind: 'Video', version: 'v1', date: '09 Nov', status: 'Draft', client: 'saffron', tone: '#ffe0ec' },
]

export const SCHEDULE = [
  { id: 'e1', title: 'Client call', who: 'Lumen Skincare', time: '9:00 – 9:45 AM', start: 9, kind: 'client', tone: 'blue' },
  { id: 'e2', title: 'Team standup', who: 'Whole team', time: '12:00 – 12:35 PM', start: 12, kind: 'mine', tone: 'green' },
  { id: 'e3', title: 'Campaign launch', who: 'Monsoon Apparel', time: '2:00 – 2:45 PM', start: 14, kind: 'client', tone: 'orange' },
  { id: 'e4', title: 'Creative review', who: 'Design team', time: '4:00 – 4:30 PM', start: 16, kind: 'mine', tone: 'violet' },
]

export const INVOICES = [
  { id: 'INV-2611', client: 'monsoon', issued: '01 Nov 2026', due: '15 Nov 2026', amount: 420000, status: 'Due' },
  { id: 'INV-2610', client: 'lumen', issued: '01 Nov 2026', due: '15 Nov 2026', amount: 310000, status: 'Due' },
  { id: 'INV-2609', client: 'kite', issued: '15 Oct 2026', due: '30 Oct 2026', amount: 260000, status: 'Overdue' },
  { id: 'INV-2608', client: 'saffron', issued: '01 Oct 2026', due: '15 Oct 2026', amount: 185000, status: 'Paid' },
  { id: 'INV-2607', client: 'northwind', issued: '01 Oct 2026', due: '15 Oct 2026', amount: 150000, status: 'Paid' },
  { id: 'INV-2606', client: 'brewhaus', issued: '01 Oct 2026', due: '15 Oct 2026', amount: 95000, status: 'Paid' },
  { id: 'INV-2605', client: 'monsoon', issued: '01 Oct 2026', due: '15 Oct 2026', amount: 420000, status: 'Paid' },
]

export const REVENUE = [
  { month: 'Jun', value: 9.8 }, { month: 'Jul', value: 11.2 }, { month: 'Aug', value: 12.1 },
  { month: 'Sep', value: 12.9 }, { month: 'Oct', value: 13.6 }, { month: 'Nov', value: 15 },
]

export const REPORTS = [
  { id: 'r1', title: 'Lumen · Q4 performance', client: 'lumen', period: 'Oct – Dec 2026', status: 'Draft', updated: '10 Nov' },
  { id: 'r2', title: 'Monsoon Launch · weekly', client: 'monsoon', period: 'Week 45', status: 'Sent', updated: '09 Nov' },
  { id: 'r3', title: 'Kite · paid search audit', client: 'kite', period: 'Sep – Nov 2026', status: 'Draft', updated: '08 Nov' },
  { id: 'r4', title: 'Northwind · campaign recap', client: 'northwind', period: 'October 2026', status: 'Sent', updated: '02 Nov' },
]

export const STRATEGY = [
  { id: 's1', client: 'monsoon', title: 'Own the first rain', pillar: 'Seasonal moments', goal: 'Lift online sales 18% in the launch window', status: 'Approved', progress: 38, review: '02 Nov' },
  { id: 's2', client: 'lumen', title: 'Skin you can see through', pillar: 'Creator proof', goal: 'Grow repeat buyers to 30%', status: 'In review', review: '12 Nov' },
  { id: 's3', client: 'kite', title: 'Money without the jargon', pillar: 'Plain-language finance', goal: 'Cut cost per install by 25%', status: 'Draft', review: '15 Nov' },
  { id: 's4', client: 'saffron', title: 'A kitchen with stories', pillar: 'Founder voice', goal: '40% more weekday covers', status: 'Approved', progress: 55, review: '20 Oct' },
  { id: 's5', client: 'northwind', title: 'Monsoon escapes', pillar: 'Destination storytelling', goal: 'Fill 70% of the Kerala package slots', status: 'Approved', progress: 46, review: '28 Oct' },
  { id: 's6', client: 'brewhaus', title: 'Your third place', pillar: 'Community and loyalty', goal: '2,000 loyalty-app sign-ups', status: 'Draft', review: '18 Nov' },
]

export const PUBLISHING = [
  { id: 'q1', title: 'Monsoon hero carousel', client: 'monsoon', channel: 'Instagram', when: 'Today · 6:00 PM', status: 'Scheduled' },
  { id: 'q2', title: 'Glow Serum creator reel', client: 'lumen', channel: 'Instagram', when: 'Thu · 11:00 AM', status: 'Scheduled' },
  { id: 'q3', title: 'Winter menu teaser', client: 'saffron', channel: 'Facebook', when: 'Fri · 1:00 PM', status: 'Waiting approval' },
  { id: 'q4', title: 'Kerala getaways story', client: 'northwind', channel: 'Instagram Stories', when: 'Sat · 9:30 AM', status: 'Draft' },
  { id: 'q5', title: 'Monsoon launch film', client: 'monsoon', channel: 'YouTube', when: 'Mon · 10:00 AM', status: 'Scheduled' },
]

export const NOTIFICATIONS = [
  { id: 'n1', text: 'Priya left feedback on Monsoon Hero Banner', when: '12 min ago' },
  { id: 'n2', text: 'Kite App Installs is over 85% of budget', when: '1 h ago' },
  { id: 'n3', text: 'Sara moved “Brief the festive script” to In progress', when: '3 h ago' },
]

// ---------- helpers ----------
export const byId = (list, id) => list.find((x) => x.id === id)
export const client = (id) => byId(CLIENTS, id)
export const project = (id) => byId(PROJECTS, id)
export const person = (id) => byId(TEAM, id)
export const inr = (n) => `₹${n >= 100000 ? `${(n / 100000).toFixed(n % 100000 ? 1 : 0)}L` : n.toLocaleString('en-IN')}`
export const num = (n) => (n >= 1000 ? `${(n / 1000).toFixed(n >= 100000 ? 0 : 1)}k` : String(n))
