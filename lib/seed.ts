import { DAY, HOUR, quote, type Job, type State, type Worker } from "./domain.ts";

// Every person, organization and review here is fictional sample data.
const w = (p: Partial<Worker> & Pick<Worker, "id" | "name" | "headline" | "about" | "cats" | "skills" | "area" | "rate" | "hue">): Worker => ({
  idCheck: "passed", bankCheck: "passed", background: "passed", approved: true, suspended: false, contractorNo: null, licenses: [],
  vouches: [], rating: 4.8, reviews: 9, completed: 12, proof: "Photos and one reference on file", ...p,
});

export const SAMPLE_WORKERS: Worker[] = [
  w({ id: "w1", name: "Yusuf Karimi", headline: "Lawns, yards and tidy edges", about: "I look after yards around Hilltop on evenings and weekends. I bring my own mower and take the clippings with me.", cats: ["home"], skills: ["Lawn mowing", "Yard cleanup", "Furniture assembly"], area: "Hilltop", rate: 4000, hue: 226, rating: 4.9, reviews: 14, completed: 16, vouches: [{ org: "Hilltop Sample Masjid", kind: "Masjid" }] }),
  w({ id: "w2", name: "Leila Haddad", headline: "Careful, unhurried house cleaning", about: "Kitchens and bathrooms are my specialty. I use fragrance-free products unless you ask otherwise.", cats: ["home"], skills: ["House cleaning"], area: "North End", rate: 9000, hue: 338, rating: 4.9, reviews: 21, completed: 26, vouches: [{ org: "Northside Family Center", kind: "Nonprofit" }] }),
  w({ id: "w3", name: "Mateo Ruiz", headline: "Moving help with a pickup truck", about: "Apartment moves, single heavy items and store pickups. Blankets and straps included.", cats: ["moving"], skills: ["Moving help", "Pickup and delivery"], area: "South End", rate: 12000, hue: 22, rating: 4.8, reviews: 17, completed: 19, vouches: [{ org: "Previous employer", kind: "Employer" }] }),
  w({ id: "w4", name: "Grace Okafor", headline: "Math and science, grades 6 to 12", about: "Former classroom aide. We work through your student's own homework, then practice what was hard.", cats: ["tutoring"], skills: ["School subjects", "English practice"], area: "University Place", rate: 4500, hue: 162, rating: 5, reviews: 11, completed: 31, proof: "Teaching reference checked", vouches: [{ org: "Fern Street Church", kind: "Church" }] }),
  w({ id: "w5", name: "Daniel Kim", headline: "Repairs and painting", about: "Doors, drywall, shelves, fences and fresh paint. Registered contractor for larger work.", cats: ["trades", "home"], skills: ["Small repairs", "Painting", "Furniture assembly", "Lawn mowing"], area: "West End", rate: 9000, hue: 196, contractorNo: "SAMPLE-0427", rating: 4.7, reviews: 13, completed: 15 }),
  w({ id: "w6", name: "Amina Hassan", headline: "Arabic reading and conversation", about: "Patient lessons for beginners of any age, in person or at the library.", cats: ["tutoring"], skills: ["Arabic and Quran", "English practice"], area: "Eastside", rate: 4500, hue: 282, rating: 4.9, reviews: 8, completed: 22, proof: "Teaching certificate on file", vouches: [{ org: "Hilltop Sample Masjid", kind: "Masjid" }] }),
  w({ id: "w7", name: "Tom Becker", headline: "Errands, groceries and light lifting", about: "Retired and happy to help. I send a photo of the receipt every time.", cats: ["moving", "home"], skills: ["Grocery run", "Pickup and delivery", "Yard cleanup", "Lawn mowing"], area: "Lakewood", rate: 4000, hue: 44, rating: 5, reviews: 2, completed: 2 }),
  w({ id: "w8", name: "Priya Nair", headline: "Algebra without the panic", about: "UW Tacoma student. Weekly sessions with a short written recap for parents.", cats: ["tutoring"], skills: ["School subjects"], area: "Hilltop", rate: 4000, hue: 310, rating: 4.8, reviews: 6, completed: 14 }),
  w({ id: "w9", name: "Omar Siddiq", headline: "Moving and assembly", about: "Strong back, careful hands.", cats: ["moving", "home"], skills: ["Moving help", "Furniture assembly"], area: "Eastside", rate: 6000, hue: 130, approved: false, rating: 0, reviews: 0, completed: 0, proof: "Two photos of past work" }),
  w({ id: "w10", name: "Hannah Cole", headline: "House cleaning", about: "Five years with a cleaning company.", cats: ["home"], skills: ["House cleaning"], area: "South End", rate: 8000, hue: 12, approved: false, background: "pending", rating: 0, reviews: 0, completed: 0, proof: "Employer reference on file" }),
  w({ id: "w11", name: "Carlos Mendes", headline: "Leaks, clogs and new fixtures", about: "Licensed plumber. I tell you what's wrong and what it costs before I pick up a wrench.", cats: ["trades"], skills: ["Plumbing"], area: "South End", rate: 15000, hue: 204, contractorNo: "SAMPLE-0911", licenses: [{ service: "plumbing", no: "SAMPLE-PL-118" }], rating: 4.9, reviews: 18, completed: 24, vouches: [{ org: "Previous employer", kind: "Employer" }] }),
  w({ id: "w12", name: "Nadia Rahman", headline: "Outlets, lights and safe wiring", about: "Licensed electrician. I test everything twice and leave the work area clean.", cats: ["trades"], skills: ["Electrical"], area: "North End", rate: 16000, hue: 48, contractorNo: "SAMPLE-0732", licenses: [{ service: "electrical", no: "SAMPLE-EL-204" }], rating: 4.9, reviews: 15, completed: 20 }),
  w({ id: "w13", name: "Sam Whitaker", headline: "Furnaces, heat pumps and AC", about: "Seasonal tune-ups and repairs. I'll show you how to change the filter, too.", cats: ["trades"], skills: ["Heating and cooling"], area: "Lakewood", rate: 18000, hue: 8, contractorNo: "SAMPLE-0655", licenses: [{ service: "heating", no: "SAMPLE-HC-087" }], rating: 4.7, reviews: 9, completed: 13 }),
  w({ id: "w14", name: "Bilal Aziz", headline: "Roof leaks and missing shingles", about: "Repairs and inspections with photos from the roof, so you can see what I see.", cats: ["trades"], skills: ["Roofing"], area: "Eastside", rate: 40000, hue: 262, contractorNo: "SAMPLE-0588", licenses: [{ service: "roofing", no: "SAMPLE-RF-031" }], rating: 4.8, reviews: 7, completed: 10, vouches: [{ org: "Hilltop Sample Masjid", kind: "Masjid" }] }),
];

export function seed(now = Date.now()): State {
  const base: Omit<Job, "id" | "title" | "description" | "cat" | "service" | "area" | "address" | "price" | "date" | "hours" | "customer"> = {
    status: "open", funder: null, workerId: null, invited: null, weekly: false, minor: false, createdAt: now - 3 * HOUR, completedAt: null, mine: false, postSeconds: -1,
  };
  const jobs: Job[] = [
    { ...base, id: "j1", title: "Clean kitchen and two bathrooms", description: "Guests arrive this weekend. Supplies are under the sink.", cat: "home", service: "clean", area: "North End", address: "118 Sample St", price: 9000, date: now + 2 * DAY, hours: 3, customer: "Dana W.", mine: true },
    { ...base, id: "j2", title: "Weekly algebra help for a 9th grader", description: "One hour after school, at our kitchen table. A parent is always home.", cat: "tutoring", service: "school", area: "North End", address: "118 Sample St", price: 4500, date: now + DAY, hours: 1, customer: "Dana W.", mine: true, status: "in_progress", workerId: "w4", weekly: true, minor: true, createdAt: now - 3 * DAY },
    { ...base, id: "j3", title: "Put together a bed frame", description: "Queen size, all parts are in the box.", cat: "home", service: "assembly", area: "North End", address: "118 Sample St", price: 6000, date: now - 6 * DAY, hours: 2, customer: "Dana W.", mine: true, status: "paid", workerId: "w1", createdAt: now - 9 * DAY, completedAt: now - 6 * DAY },
    { ...base, id: "j4", title: "Carry a couch up one flight", description: "Two-seater, wide stairs. Needs two trips at most.", cat: "moving", service: "moving", area: "South End", address: "42 Example Ave", price: 8000, date: now + DAY, hours: 1, customer: "Marcus T." },
    { ...base, id: "j5", title: "Rake leaves and trim the front hedge", description: "Bags provided. The green bin has room.", cat: "home", service: "yard", area: "West End", address: "9 Placeholder Ln", price: 8000, date: now + 3 * DAY, hours: 3, customer: "Eileen P.", createdAt: now - 5 * HOUR },
    { ...base, id: "j6", title: "Rebuild a section of backyard fence", description: "About 30 feet. Posts are down after the storm.", cat: "trades", service: "repair", area: "University Place", address: "77 Mock Rd", price: 65000, date: now + 6 * DAY, hours: 9, customer: "Raj S." },
    { ...base, id: "j11", title: "Fix a dripping kitchen faucet", description: "Drips all night. The shutoff valve under the sink works.", cat: "trades", service: "plumbing", area: "North End", address: "52 Mock Rd", price: 15000, date: now + 2 * DAY, hours: 2, customer: "Eileen P.", createdAt: now - HOUR },
    { ...base, id: "j7", title: "Pick up and carry a dresser", description: "From a shop on 6th Ave to a second-floor flat.", cat: "moving", service: "errand", area: "Hilltop", address: "300 Demo Ct", price: 7000, date: now - DAY, hours: 1, customer: "Nora B.", status: "disputed", workerId: "w3", createdAt: now - 4 * DAY, completedAt: now - 20 * HOUR },
    { ...base, id: "j8", title: "Deep clean before move-out", description: "Two-bedroom apartment, already empty.", cat: "home", service: "clean", area: "Lakewood", address: "15 Trial Way", price: 12000, date: now - DAY, hours: 4, customer: "Chris L.", status: "completed", workerId: "w2", createdAt: now - 5 * DAY, completedAt: now - 16 * HOUR },
    { ...base, id: "j9", title: "Grocery run for a neighbor", description: "A short list from one store, left at the door.", cat: "moving", service: "grocery", area: "Eastside", address: "61 Private Pl", price: 4000, date: now - 4 * DAY, hours: 1, customer: "Community Job", funder: "org1", status: "paid", workerId: "w7", createdAt: now - 6 * DAY, completedAt: now - 4 * DAY },
    { ...base, id: "j10", title: "Mow the yard for an elder neighbor", description: "Small front yard with a flat path. Please knock first.", cat: "home", service: "lawn", area: "Hilltop", address: "8 Private Pl", price: 4000, date: now + 2 * DAY, hours: 1, customer: "Community Job", funder: "org1", createdAt: now - 2 * HOUR },
  ];
  const pay = (id: string, status: "held" | "released") => {
    const j = jobs.find((x) => x.id === id)!;
    return { ...quote(j.price, j.cat, !!j.funder), jobId: id, status, at: j.createdAt };
  };
  return {
    v: 2, role: "customer", workerId: "w1", skew: 0, seq: 100, workers: SAMPLE_WORKERS, draft: null,
    orgs: [{ id: "org1", name: "Hilltop Sample Masjid", type: "Masjid", coordinator: "Khadija N.", budget: 50000 }],
    requests: [
      { id: "q1", orgId: "org1", recipient: "Samira Yousef", privateNote: "Arrived last week with two children. Third-floor walk-up.", service: "moving", title: "Carry boxes and beds into an apartment", description: "Third floor, no elevator. Everything is already in the parking lot.", price: 15000, hours: 3, area: "Lakewood", address: "210 Private Pl, Apt 3C", date: now + 2 * DAY, status: "pending" },
      { id: "q2", orgId: "org1", recipient: "Walter Greene", privateNote: "Recovering from surgery until next month.", service: "grocery", title: "Weekly groceries for a neighbor recovering at home", description: "One store, about ten items, left inside the porch.", price: 4000, hours: 1, area: "Hilltop", address: "14 Private Pl", date: now + DAY, status: "pending" },
    ],
    jobs,
    offers: [
      { id: "o1", jobId: "j1", workerId: "w2", price: 9000, message: "I have Friday morning free and can finish before noon.", when: "Friday, 9 AM", status: "sent", at: now - 2 * HOUR },
      { id: "o2", jobId: "j1", workerId: "w5", price: 11000, message: "I can come any evening and bring supplies.", when: "Any evening after 5", status: "sent", at: now - HOUR },
    ],
    payments: [pay("j2", "held"), pay("j3", "released"), pay("j7", "held"), pay("j8", "held"), pay("j9", "released")],
    disputes: [{ id: "d1", jobId: "j7", reason: "Something was damaged", detail: "One drawer front has a scratch about four inches long.", photo: true, decision: null, refunded: 0, at: now - 12 * HOUR }],
    reviews: [
      { id: "r1", jobId: "x1", workerId: "w1", author: "Eileen P.", rating: 5, comment: "On time, neat edges, and swept the path without being asked.", at: now - 12 * DAY },
      { id: "r2", jobId: "x2", workerId: "w2", author: "Chris L.", rating: 5, comment: "The oven looks new.", at: now - 15 * DAY },
      { id: "r3", jobId: "x3", workerId: "w4", author: "Marcus T.", rating: 5, comment: "My daughter went from dreading math to finishing it first.", at: now - 8 * DAY },
      { id: "r4", jobId: "x4", workerId: "w3", author: "Raj S.", rating: 5, comment: "Moved a one-bedroom in two hours. Nothing broken.", at: now - 20 * DAY },
    ],
    messages: [{ id: "m1", jobId: "j2", from: "Grace Okafor", text: "We finished chapter 4 today. Factoring is next week.", at: now - 5 * HOUR }],
  };
}
