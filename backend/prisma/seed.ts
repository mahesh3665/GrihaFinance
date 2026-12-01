import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding GrihaFinance database...');

  // Hash password
  const hashedPassword = await bcrypt.hash('Password@123', 10);

  // Upsert demo user
  const user = await prisma.user.upsert({
    where: { email: 'demo@grihafinance.in' },
    update: {
      password: hashedPassword,
      name: 'Priya & Rajesh Sharma',
      currency: '₹',
      monthlyIncome: 85000,
    },
    create: {
      email: 'demo@grihafinance.in',
      password: hashedPassword,
      name: 'Priya & Rajesh Sharma',
      currency: '₹',
      monthlyIncome: 85000,
    },
  });

  console.log(`Created/Verified demo user: ${user.email} (ID: ${user.id})`);

  // Clear existing transactions, budgets, goals for demo user to keep seed idempotent
  await prisma.transaction.deleteMany({ where: { userId: user.id } });
  await prisma.budget.deleteMany({ where: { userId: user.id } });
  await prisma.savingsGoal.deleteMany({ where: { userId: user.id } });
  await prisma.planningProfile.deleteMany({ where: { userId: user.id } });
  await prisma.userSavedScheme.deleteMany({ where: { userId: user.id } });

  const now = new Date();
  const currentMonth = now.getMonth() + 1;
  const currentYear = now.getFullYear();

  // Helper date function
  const daysAgo = (days: number) => {
    const d = new Date();
    d.setDate(d.getDate() - days);
    return d;
  };

  const daysAhead = (days: number) => {
    const d = new Date();
    d.setDate(d.getDate() + days);
    return d;
  };

  // Seed Transactions
  const transactions = [
    // Income
    {
      userId: user.id,
      type: 'INCOME',
      category: 'Salary',
      amount: 65000,
      date: daysAgo(20),
      description: 'Rajesh Monthly Salary - TechCorp India',
      paymentMethod: 'Bank Transfer',
      isRecurring: true,
      billingFrequency: 'MONTHLY',
    },
    {
      userId: user.id,
      type: 'INCOME',
      category: 'Business & Freelance',
      amount: 20000,
      date: daysAgo(12),
      description: 'Priya Architectural Design Consultation fee',
      paymentMethod: 'UPI',
      isRecurring: false,
      billingFrequency: null,
    },
    {
      userId: user.id,
      type: 'INCOME',
      category: 'Other Income',
      amount: 1850,
      date: daysAgo(5),
      description: 'Quarterly Fixed Deposit interest credit',
      paymentMethod: 'Bank Transfer',
      isRecurring: false,
      billingFrequency: null,
    },

    // Expenses - Fixed & Housing
    {
      userId: user.id,
      type: 'EXPENSE',
      category: 'Housing & Rent',
      amount: 22000,
      date: daysAgo(22),
      description: 'Monthly Apartment Rent (2BHK, Mayur Vihar)',
      paymentMethod: 'Bank Transfer',
      isRecurring: true,
      billingFrequency: 'MONTHLY',
    },

    // Expenses - Groceries & Essentials
    {
      userId: user.id,
      type: 'EXPENSE',
      category: 'Groceries & Essentials',
      amount: 4800,
      date: daysAgo(21),
      description: 'Monthly staple grains, pulses & spices (Local Kirana)',
      paymentMethod: 'UPI',
      isRecurring: false,
    },
    {
      userId: user.id,
      type: 'EXPENSE',
      category: 'Groceries & Essentials',
      amount: 3900,
      date: daysAgo(14),
      description: 'D-Mart Monthly Supermarket Basket & Cleaning Supplies',
      paymentMethod: 'Debit Card',
      isRecurring: false,
    },
    {
      userId: user.id,
      type: 'EXPENSE',
      category: 'Groceries & Essentials',
      amount: 2950,
      date: daysAgo(7),
      description: 'Blinkit / Zepto quick fresh dairy & produce delivery',
      paymentMethod: 'UPI',
      isRecurring: false,
    },
    {
      userId: user.id,
      type: 'EXPENSE',
      category: 'Groceries & Essentials',
      amount: 2850,
      date: daysAgo(2),
      description: 'Weekly Organic Sabzi Mandi & fresh fruits',
      paymentMethod: 'Cash',
      isRecurring: false,
    },

    // Expenses - Utilities & Bills
    {
      userId: user.id,
      type: 'EXPENSE',
      category: 'Utilities & Bills',
      amount: 2400,
      date: daysAgo(16),
      description: 'BSES Electricity Bill (Summer cooling & fans)',
      paymentMethod: 'UPI',
      isRecurring: true,
      billingFrequency: 'MONTHLY',
    },
    {
      userId: user.id,
      type: 'EXPENSE',
      category: 'Utilities & Bills',
      amount: 900,
      date: daysAgo(10),
      description: 'Indraprastha Gas Limited (IGL) piped domestic gas',
      paymentMethod: 'UPI',
      isRecurring: true,
      billingFrequency: 'MONTHLY',
    },
    {
      userId: user.id,
      type: 'EXPENSE',
      category: 'Utilities & Bills',
      amount: 500,
      date: daysAgo(4),
      description: 'Airtel Xstream Fiber 200Mbps Home Wifi',
      paymentMethod: 'Credit Card',
      isRecurring: true,
      billingFrequency: 'MONTHLY',
    },

    // Expenses - Education & Children
    {
      userId: user.id,
      type: 'EXPENSE',
      category: 'Education & Children',
      amount: 5000,
      date: daysAgo(18),
      description: "Aarav's School activity fee & stationery kit",
      paymentMethod: 'Bank Transfer',
      isRecurring: true,
      billingFrequency: 'MONTHLY',
    },
    {
      userId: user.id,
      type: 'EXPENSE',
      category: 'Education & Children',
      amount: 1500,
      date: daysAgo(8),
      description: 'Classical Bharatnatyam & Chess weekend academy',
      paymentMethod: 'UPI',
      isRecurring: true,
      billingFrequency: 'MONTHLY',
    },

    // Expenses - Healthcare & Medical
    {
      userId: user.id,
      type: 'EXPENSE',
      category: 'Healthcare & Medical',
      amount: 1400,
      date: daysAgo(15),
      description: "Grandmother's regular BP & thyroid prescription refill",
      paymentMethod: 'UPI',
      isRecurring: true,
      billingFrequency: 'MONTHLY',
    },
    {
      userId: user.id,
      type: 'EXPENSE',
      category: 'Healthcare & Medical',
      amount: 800,
      date: daysAgo(6),
      description: 'Family dental hygiene checkup & fluoride treatment',
      paymentMethod: 'UPI',
      isRecurring: false,
    },

    // Expenses - Transport & Fuel
    {
      userId: user.id,
      type: 'EXPENSE',
      category: 'Transport & Fuel',
      amount: 2600,
      date: daysAgo(17),
      description: 'Car Petrol full tank top-up (Indian Oil)',
      paymentMethod: 'Credit Card',
      isRecurring: false,
    },
    {
      userId: user.id,
      type: 'EXPENSE',
      category: 'Transport & Fuel',
      amount: 1600,
      date: daysAgo(3),
      description: 'Delhi Metro Smart Cards recharge & local auto fares',
      paymentMethod: 'UPI',
      isRecurring: false,
    },

    // Expenses - Discretionary & Leisure
    {
      userId: user.id,
      type: 'EXPENSE',
      category: 'Discretionary & Leisure',
      amount: 3200,
      date: daysAgo(13),
      description: 'Family Sunday Dinner at Haldiram’s / Barbeque Nation',
      paymentMethod: 'Credit Card',
      isRecurring: false,
    },
    {
      userId: user.id,
      type: 'EXPENSE',
      category: 'Discretionary & Leisure',
      amount: 1400,
      date: daysAgo(9),
      description: 'Weekend cinema tickets and snacks for 3',
      paymentMethod: 'UPI',
      isRecurring: false,
    },
    {
      userId: user.id,
      type: 'EXPENSE',
      category: 'Discretionary & Leisure',
      amount: 800,
      date: daysAgo(5),
      description: 'Hotstar + Spotify family streaming plan',
      paymentMethod: 'Debit Card',
      isRecurring: true,
      billingFrequency: 'MONTHLY',
    },

    // Upcoming Bills (for dashboard Upcoming Bills card)
    {
      userId: user.id,
      type: 'EXPENSE',
      category: 'Utilities & Bills',
      amount: 2350,
      date: daysAhead(4),
      description: 'Upcoming: State Electricity Board Bill',
      paymentMethod: 'UPI',
      isRecurring: true,
      billingFrequency: 'MONTHLY',
    },
    {
      userId: user.id,
      type: 'EXPENSE',
      category: 'Utilities & Bills',
      amount: 899,
      date: daysAhead(9),
      description: 'Upcoming: High-speed Fiber Broadband renewal',
      paymentMethod: 'Credit Card',
      isRecurring: true,
      billingFrequency: 'MONTHLY',
    },
    {
      userId: user.id,
      type: 'EXPENSE',
      category: 'Healthcare & Medical',
      amount: 1550,
      date: daysAhead(14),
      description: 'Upcoming: HDFC ERGO Family Health Super Top-up EMI',
      paymentMethod: 'Bank Transfer',
      isRecurring: true,
      billingFrequency: 'MONTHLY',
    },
    {
      userId: user.id,
      type: 'EXPENSE',
      category: 'Utilities & Bills',
      amount: 850,
      date: daysAhead(18),
      description: 'Upcoming: Indane LPG Cylinder delivery',
      paymentMethod: 'Cash',
      isRecurring: true,
      billingFrequency: 'MONTHLY',
    },
  ];

  await prisma.transaction.createMany({
    data: transactions,
  });
  console.log(`Created ${transactions.length} sample household transactions`);

  // Seed Budgets for current month
  const budgets = [
    {
      userId: user.id,
      category: 'Housing & Rent',
      monthlyLimit: 22000,
      month: currentMonth,
      year: currentYear,
      alertThreshold: 90,
    },
    {
      userId: user.id,
      category: 'Groceries & Essentials',
      monthlyLimit: 16000,
      month: currentMonth,
      year: currentYear,
      alertThreshold: 80, // Used: 14500 (90.6%) -> Alert triggered!
    },
    {
      userId: user.id,
      category: 'Utilities & Bills',
      monthlyLimit: 4500,
      month: currentMonth,
      year: currentYear,
      alertThreshold: 80, // Used: 3800 (84.4%) -> Alert triggered!
    },
    {
      userId: user.id,
      category: 'Education & Children',
      monthlyLimit: 8000,
      month: currentMonth,
      year: currentYear,
      alertThreshold: 80,
    },
    {
      userId: user.id,
      category: 'Healthcare & Medical',
      monthlyLimit: 4000,
      month: currentMonth,
      year: currentYear,
      alertThreshold: 80,
    },
    {
      userId: user.id,
      category: 'Transport & Fuel',
      monthlyLimit: 5500,
      month: currentMonth,
      year: currentYear,
      alertThreshold: 80,
    },
    {
      userId: user.id,
      category: 'Discretionary & Leisure',
      monthlyLimit: 6000,
      month: currentMonth,
      year: currentYear,
      alertThreshold: 80, // Used: 5400 (90%) -> Alert triggered!
    },
  ];

  for (const b of budgets) {
    await prisma.budget.create({ data: b });
  }
  console.log(`Created ${budgets.length} monthly household budgets with alert thresholds`);

  // Seed Savings Goals
  const goals = [
    {
      userId: user.id,
      name: 'Emergency Buffer Fund (6 Months)',
      targetAmount: 250000,
      currentAmount: 165000,
      monthlyPlannedContribution: 12000,
      deadline: daysAhead(240), // ~8 months
      category: 'Security',
      color: '#10B981', // Emerald
    },
    {
      userId: user.id,
      name: "Aarav's Higher Education Corpus",
      targetAmount: 800000,
      currentAmount: 240000,
      monthlyPlannedContribution: 15000,
      deadline: daysAhead(1200), // ~3.5 years
      category: 'Education',
      color: '#3B82F6', // Blue
    },
    {
      userId: user.id,
      name: 'PM Surya Ghar Rooftop Solar Setup',
      targetAmount: 110000,
      currentAmount: 68000,
      monthlyPlannedContribution: 7000,
      deadline: daysAhead(180), // ~6 months
      category: 'Home Upgrade',
      color: '#F59E0B', // Amber
    },
    {
      userId: user.id,
      name: 'Annual Family Pilgrimage & Vacation',
      targetAmount: 60000,
      currentAmount: 42000,
      monthlyPlannedContribution: 4500,
      deadline: daysAhead(120), // 4 months
      category: 'Travel & Lifestyle',
      color: '#8B5CF6', // Purple
    },
  ];

  for (const g of goals) {
    await prisma.savingsGoal.create({ data: g });
  }
  console.log(`Created ${goals.length} structured savings goals with projections`);

  // Seed Government Schemes
  const schemes = [
    {
      name: 'Pradhan Mantri Awas Yojana - Urban (PMAY-U 2.0)',
      category: 'Housing',
      shortDescription: 'Subsidized housing credit and interest subvention for urban middle and lower income families.',
      purpose: 'Ensures pucca dwelling houses for eligible urban families through interest subsidy on home construction or purchase.',
      eligibilitySummary: 'EWS (income up to ₹3L), LIG (₹3L-₹6L), and MIG (₹6L-₹9L). Household must not own a pucca house in India.',
      eligibilityCriteria: JSON.stringify([
        'Applicant household must not own an all-weather pucca house anywhere in India in any family member name.',
        'Annual household income within EWS (up to ₹3 Lakh), LIG (₹3 to 6 Lakh), or MIG (₹6 to 9 Lakh) brackets.',
        'Female ownership or co-ownership of the property is strongly prioritized or mandated for new construction.',
        'Aadhaar seeding is compulsory for all adult household members.',
      ]),
      benefits: 'Interest subsidy of up to 4% on home loans up to ₹25 Lakh for a tenure of up to 12 years; direct subsidy disbursed to loan account.',
      requiredDocuments: JSON.stringify([
        'Aadhaar Card and Voter ID for all adult family members',
        'Income proof (ITR / Form 16 / Salary slips or Tehsildar income certificate)',
        'Approved building plan or allotment letter from developer/authority',
        'Notarized affidavit affirming no pucca house is owned in India',
        'Cancelled bank cheque / passbook copy for subsidy credit',
      ]),
      officialSourceUrl: 'https://pmay-urban.gov.in',
      sponsor: 'Ministry of Housing and Urban Affairs (Central Government)',
      isEducationalSample: true,
    },
    {
      name: 'Sukanya Samriddhi Yojana (SSY)',
      category: 'Women & Children',
      shortDescription: 'High-yield, tax-exempt savings scheme dedicated to secure girl child education and financial independence.',
      purpose: 'Encourages parents to build a dedicated education and wedding fund for female children with government-backed sovereign returns.',
      eligibilitySummary: 'Girl child up to age 10. Maximum 2 accounts per family (or 3 in case of twin girls).',
      eligibilityCriteria: JSON.stringify([
        'Account can be opened by parents or legal guardians for a girl child aged from birth up to 10 years.',
        'Only one account per girl child, and maximum two accounts per household (relaxed for twin births).',
        'Minimum deposit of ₹250 per financial year and maximum of ₹1,50,000 per financial year.',
        'Account matures 21 years from the date of opening, or upon marriage of the girl after attaining 18 years.',
      ]),
      benefits: 'Attractive sovereign-guaranteed interest rate (~8.2% p.a.), full Exempt-Exempt-Exempt (EEE) tax status under Section 80C.',
      requiredDocuments: JSON.stringify([
        'Girl child’s original Birth Certificate from municipal corporation or hospital',
        'Aadhaar card and PAN card of the parent / legal guardian',
        'Proof of address (Electricity bill / Passport / Voter ID)',
        'Recent passport size photographs of child and guardian',
      ]),
      officialSourceUrl: 'https://www.indiapost.gov.in',
      sponsor: 'Ministry of Finance (Central Government)',
      isEducationalSample: true,
    },
    {
      name: 'Ayushman Bharat - PM Jan Arogya Yojana (AB-PMJAY)',
      category: 'Healthcare',
      shortDescription: 'Cashless inpatient healthcare coverage of ₹5 Lakh per year for vulnerable and senior citizen households.',
      purpose: 'Eliminates catastrophic out-of-pocket medical expenditure by providing secondary and tertiary hospital treatment coverage.',
      eligibilitySummary: 'Families listed under SECC criteria, plus all senior citizens aged 70+ irrespective of income.',
      eligibilityCriteria: JSON.stringify([
        'Households identified under rural and urban deprivation criteria in the SECC database.',
        'Universal coverage for all Indian senior citizens aged 70 years and above, irrespective of economic status.',
        'No ceiling on family size or age of family members.',
        'Pre-existing conditions are covered from day one.',
      ]),
      benefits: 'Cashless hospital treatment up to ₹5,00,000 per family per year across 29,000+ empaneled public and private hospitals nationwide.',
      requiredDocuments: JSON.stringify([
        'Aadhaar Card with mobile OTP linkage',
        'Ration card or official family ID document',
        'PM-JAY beneficiary letter / Ayushman Golden Card if already issued',
      ]),
      officialSourceUrl: 'https://pmjay.gov.in',
      sponsor: 'National Health Authority (NHA)',
      isEducationalSample: true,
    },
    {
      name: 'PM Surya Ghar: Muft Bijli Yojana',
      category: 'Household Savings',
      shortDescription: 'Solar rooftop subsidy scheme providing up to 300 units of free clean electricity per month.',
      purpose: 'Enables middle and working-class homes to generate clean solar power on their rooftops and drastically lower household electricity bills.',
      eligibilitySummary: 'Residential households with legal grid electricity connection and sufficient unobstructed rooftop area.',
      eligibilityCriteria: JSON.stringify([
        'Applicant must be an Indian citizen possessing a residential electricity connection in their own name.',
        'Adequate shadow-free rooftop area suitable for installing solar PV panels (approx. 100 sq ft per kW).',
        'Agreement to connect net-metering bidirectional grid connection with local DISCOM.',
        'Previous solar subsidy benefits under central schemes must not have been availed on the same meter.',
      ]),
      benefits: 'Direct financial subsidy of up to ₹30,000 for 1kW, ₹60,000 for 2kW, and ₹78,000 for 3kW or larger systems; zero electricity bills.',
      requiredDocuments: JSON.stringify([
        'Latest electricity bill in applicant’s name',
        'Rooftop ownership proof or consent from housing society',
        'Cancelled cheque / bank passbook copy for direct subsidy transfer',
        'Aadhaar Card and passport size photo',
      ]),
      officialSourceUrl: 'https://pmsuryaghar.gov.in',
      sponsor: 'Ministry of New and Renewable Energy',
      isEducationalSample: true,
    },
    {
      name: 'Atal Pension Yojana (APY)',
      category: 'Retirement & Pension',
      shortDescription: 'Government-guaranteed monthly pension for informal sector workers and household wage earners.',
      purpose: 'Secures retirement dignity with fixed lifelong pensions for individuals not covered under formal provident funds.',
      eligibilitySummary: 'Indian citizens aged between 18 and 40 years with a valid savings bank or post office account.',
      eligibilityCriteria: JSON.stringify([
        'Citizens between 18 and 40 years of age with a KYC-compliant savings bank account.',
        'Must not be an existing income taxpayer (as per revised guidelines).',
        'Contributions are auto-debited monthly, quarterly, or half-yearly from the savings bank.',
      ]),
      benefits: 'Guaranteed minimum monthly pension of ₹1,000, ₹2,000, ₹3,000, ₹4,000, or ₹5,000 upon reaching 60 years; full corpus returned to nominee.',
      requiredDocuments: JSON.stringify([
        'Active Savings Bank Account with auto-debit consent',
        'Aadhaar Card and registered mobile number',
        'Nominee details and spouse identification proof',
      ]),
      officialSourceUrl: 'https://www.npscra.nsdl.co.in',
      sponsor: 'PFRDA / Ministry of Finance',
      isEducationalSample: true,
    },
    {
      name: 'Senior Citizens’ Savings Scheme (SCSS)',
      category: 'Retirement & Pension',
      shortDescription: 'Sovereign-backed regular quarterly income scheme with capital safety for elders.',
      purpose: 'Provides elderly parents with guaranteed, inflation-protective income during their golden years.',
      eligibilitySummary: 'Individuals aged 60 years or above, or retired defense personnel aged 50+.',
      eligibilityCriteria: JSON.stringify([
        'Individual aged 60 years or above on the date of opening the account.',
        'Retirees aged 55 to 60 who retired under voluntary retirement (VRS) within one month of receiving retirement benefits.',
        'Maximum investment limit of ₹30 Lakh per individual.',
        '5-year tenure with option to extend by additional 3-year blocks.',
      ]),
      benefits: 'Government-backed interest rate (~8.2% p.a.) paid directly into the bank account every quarter; Section 80C tax deduction.',
      requiredDocuments: JSON.stringify([
        'Age proof (Aadhaar / Voter ID / Passport / Matriculation certificate)',
        'PAN Card and Form 60',
        'Retirement documentation and employer discharge certificate (if below 60)',
        'Two recent passport-size photographs',
      ]),
      officialSourceUrl: 'https://www.indiapost.gov.in',
      sponsor: 'Ministry of Finance (Central Government)',
      isEducationalSample: true,
    },
    {
      name: 'Pradhan Mantri Mudra Yojana (PMMY)',
      category: 'Small Business / MSME',
      shortDescription: 'Collateral-free micro loans up to ₹20 Lakh for household small businesses and micro-enterprises.',
      purpose: 'Funds micro-enterprises, cottage industries, home bakeries, tailoring units, and retail shops without demanding collateral.',
      eligibilitySummary: 'Non-corporate, non-farm small and micro enterprises seeking working capital or equipment loans.',
      eligibilityCriteria: JSON.stringify([
        'Any Indian citizen with a viable business plan for manufacturing, processing, trading, or service sector activity.',
        'Categorized into: Shishu (loans up to ₹50,000), Kishore (₹50,000 to ₹5 Lakh), Tarun (₹5 Lakh to ₹10 Lakh), and Tarun Plus (up to ₹20 Lakh).',
        'Applicant must have no previous default record with any commercial bank or NBFC.',
      ]),
      benefits: 'Zero processing fee for Shishu loans, zero collateral requirement, institutional bank credit at regulated interest rates.',
      requiredDocuments: JSON.stringify([
        'Proof of Identity (Aadhaar / PAN / Driving License)',
        'Proof of Residence / Business Premise Rental Agreement',
        'Quotation for machinery or items to be purchased with loan proceeds',
        'Last 6 months bank statement of the proprietor/firm',
      ]),
      officialSourceUrl: 'https://www.mudra.org.in',
      sponsor: 'MUDRA / Department of Financial Services',
      isEducationalSample: true,
    },
    {
      name: 'PM Kisan Samman Nidhi (PM-KISAN)',
      category: 'Agriculture & Rural',
      shortDescription: 'Direct annual income transfer of ₹6,000 in three equal installments to farmer families.',
      purpose: 'Supports rural and agricultural households in procuring crop inputs and managing domestic financial needs between harvest cycles.',
      eligibilitySummary: 'Landholding farmer families with cultivable land holdings registered in land records.',
      eligibilityCriteria: JSON.stringify([
        'Small and marginal farmer families with cultivable land ownership.',
        'Excludes institutional landholders, constitutional post holders, serving/retired government employees, and income taxpayers.',
        'Mandatory e-KYC and land seeding in the PM-KISAN database.',
      ]),
      benefits: '₹6,000 per year transferred in 3 equal four-monthly tranches directly into Aadhaar-linked bank accounts.',
      requiredDocuments: JSON.stringify([
        'Land revenue records / Khasra-Khatauni land ownership documents',
        'Aadhaar card with biometrics / OTP verification',
        'Active bank passbook seeded with Aadhaar and NPCI mapper',
      ]),
      officialSourceUrl: 'https://pmkisan.gov.in',
      sponsor: 'Ministry of Agriculture and Farmers Welfare',
      isEducationalSample: true,
    },
  ];

  for (const s of schemes) {
    const scheme = await prisma.governmentScheme.create({ data: s });
    // Save 2 schemes for demo user
    if (s.category === 'Household Savings' || s.category === 'Women & Children') {
      await prisma.userSavedScheme.create({
        data: {
          userId: user.id,
          schemeId: scheme.id,
          status: s.category === 'Household Savings' ? 'EXPLORING' : 'BENEFITING',
          notes: s.category === 'Household Savings'
            ? 'Checked rooftop area: 180 sq ft available. Evaluating 2kW installer quotes.'
            : 'Opened SSY account at Post Office branch for daughter Aarohi in Jan 2024.',
        },
      });
    }
  }
  console.log(`Created ${schemes.length} authentic educational government schemes with official source portals`);

  // Seed Planning Profile
  await prisma.planningProfile.create({
    data: {
      userId: user.id,
      monthlyEssentialExpenses: 52000,
      monthlyDiscretionaryExpenses: 12000,
      currentEmergencyBuffer: 165000,
      targetEmergencyMonths: 6,
      householdSize: 3,
      primaryIncomeSource: 'Salaried',
      riskFactor: 'Medium',
      notes: 'Planning to build emergency buffer to ₹2,50,000 (covers 6 months of ₹40k essential baseline) before expanding equity SIPs.',
    },
  });
  console.log(`Created comprehensive household financial planning profile`);

  console.log('Seeding finished successfully!');
}

main()
  .catch((e) => {
    console.error('Seeding error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
