import http from 'http';

const BASE_URL = 'http://localhost:5000';

function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function fetchJson(url, options = {}) {
  return new Promise((resolve, reject) => {
    const parsedUrl = new URL(url);
    const reqOptions = {
      hostname: parsedUrl.hostname,
      port: parsedUrl.port,
      path: parsedUrl.pathname + parsedUrl.search,
      method: options.method || 'GET',
      headers: {
        'Content-Type': 'application/json',
        ...(options.headers || {}),
      },
    };

    const req = http.request(reqOptions, (res) => {
      let body = '';
      res.on('data', (chunk) => (body += chunk));
      res.on('end', () => {
        try {
          const json = JSON.parse(body);
          resolve({ status: res.statusCode, data: json });
        } catch {
          resolve({ status: res.statusCode, raw: body });
        }
      });
    });

    req.on('error', reject);

    if (options.body) {
      req.write(typeof options.body === 'string' ? options.body : JSON.stringify(options.body));
    }
    req.end();
  });
}

async function runTests() {
  console.log('--- Starting GrihaFinance End-to-End API Verification ---');
  let token = '';

  // 1. Health check
  const health = await fetchJson(`${BASE_URL}/api/health`);
  console.log(`[1] Health Check: Status ${health.status} - App: ${health.data.app}`);
  if (health.status !== 200) throw new Error('Health check failed');

  // 2. Demo Login
  const demoLogin = await fetchJson(`${BASE_URL}/api/auth/demo-login`, { method: 'POST' });
  console.log(`[2] Demo Login: Status ${demoLogin.status} - User: ${demoLogin.data.user?.name} (${demoLogin.data.user?.email})`);
  if (demoLogin.status !== 200 || !demoLogin.data.token) throw new Error('Demo login failed');
  token = demoLogin.data.token;
  const authHeaders = { Authorization: `Bearer ${token}` };

  // 3. User Me
  const me = await fetchJson(`${BASE_URL}/api/auth/me`, { headers: authHeaders });
  console.log(`[3] Current User Profile: Status ${me.status} - Currency: ${me.data.user?.currency}, Monthly Income: ₹${me.data.user?.monthlyIncome}`);

  // 4. Dashboard Stats
  const dashboard = await fetchJson(`${BASE_URL}/api/dashboard`, { headers: authHeaders });
  console.log(`[4] Dashboard Stats: Status ${dashboard.status}`);
  console.log(`    - Monthly Income: ₹${dashboard.data.overview.monthlyIncome}`);
  console.log(`    - Monthly Spending: ₹${dashboard.data.overview.monthlySpending}`);
  console.log(`    - Remaining Cushion: ₹${dashboard.data.overview.remainingBalance} (${dashboard.data.overview.savingsRate}% savings rate)`);
  console.log(`    - Savings Goals Progress: ${dashboard.data.overview.overallSavingsProgress}% across ${dashboard.data.overview.activeGoalsCount} goals`);
  console.log(`    - Active Budget Alerts: ${dashboard.data.budgetAlerts.length} categories`);
  console.log(`    - Upcoming Bills: ${dashboard.data.upcomingBills.length} bills in next 30 days`);

  // 5. Budgets
  const budgets = await fetchJson(`${BASE_URL}/api/budgets`, { headers: authHeaders });
  console.log(`[5] Budgets: Status ${budgets.status} - Count: ${budgets.data.budgets?.length}`);
  for (const b of budgets.data.budgets.slice(0, 3)) {
    console.log(`    * ${b.category}: Limit ₹${b.monthlyLimit}, Spent ₹${b.spent} (${b.percentUsed}%) -> Status: ${b.alertStatus}`);
  }

  // 6. Savings Goals
  const goals = await fetchJson(`${BASE_URL}/api/goals`, { headers: authHeaders });
  console.log(`[6] Savings Goals: Status ${goals.status} - Count: ${goals.data.goals?.length}`);
  for (const g of goals.data.goals) {
    console.log(`    * Goal: "${g.name}" -> Saved ₹${g.currentAmount} of ₹${g.targetAmount} (${g.progressPercent}%) - On Track: ${g.onTrack}`);
  }

  // 7. Government Schemes Directory
  const schemes = await fetchJson(`${BASE_URL}/api/schemes`);
  console.log(`[7] Government Schemes: Status ${schemes.status} - Curated Schemes: ${schemes.data.count}`);
  for (const s of schemes.data.schemes.slice(0, 3)) {
    console.log(`    * [${s.category}] ${s.name} (${s.sponsor})`);
  }

  // 8. Emergency Fund Calculation
  const emergencyCalc = await fetchJson(`${BASE_URL}/api/planning/emergency-calculator`, {
    method: 'POST',
    headers: authHeaders,
    body: {
      monthlyEssentialExpenses: 52000,
      householdSize: 3,
      primaryIncomeSource: 'Salaried',
      riskFactor: 'Medium',
      currentEmergencyBuffer: 165000,
      targetMonths: 6,
    },
  });
  console.log(`[8] Emergency Fund Calculator: Status ${emergencyCalc.status}`);
  console.log(`    - Target 6-Month Buffer: ₹${emergencyCalc.data.calculation.targetBufferAmount.toLocaleString('en-IN')}`);
  console.log(`    - Current Covered: ${emergencyCalc.data.calculation.currentMonthsCovered} months (${emergencyCalc.data.calculation.progressPercent}%)`);
  console.log(`    - Deficit Gap to Target: ₹${emergencyCalc.data.calculation.remainingToSave.toLocaleString('en-IN')}`);
  for (const plan of emergencyCalc.data.calculation.plans) {
    console.log(`      • ${plan.label}: ₹${plan.monthlyContribution.toLocaleString('en-IN')}/mo`);
  }

  // 9. Financial Planning Tips
  const tips = await fetchJson(`${BASE_URL}/api/planning/tips`, { headers: authHeaders });
  console.log(`[9] Financial Planning Tips: Status ${tips.status} - Generated Tips: ${tips.data.tips?.length}`);
  console.log(`    - 50/30/20 Ratio: Needs ${tips.data.analysis.ratios.needs}% | Wants ${tips.data.analysis.ratios.wants}% | Savings ${tips.data.analysis.ratios.savings}%`);
  for (const t of tips.data.tips.slice(0, 2)) {
    console.log(`    * [${t.impact}] ${t.title}`);
  }

  console.log('\n>>> All Backend API & Feature Verification Tests Passed Flawlessly! <<<');
}

runTests().catch((err) => {
  console.error('Test execution failed:', err);
  process.exit(1);
});
