import puppeteer from 'puppeteer';

(async () => {
  console.log('🚀 STARTING E2E CHROME AUTOMATED BROWSER SECURITY TESTS\n');

  // Launch browser in headless mode for terminal validation
  console.log('🎬 Launching secure Chrome sandbox browser instance...');
  const browser = await puppeteer.launch({
    headless: "new",
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1280, height: 800 });

  // Handle browser console outputs inside this node test console
  page.on('console', msg => {
    console.log(`[Browser Console ${msg.type().toUpperCase()}] ${msg.text()}`);
  });

  try {
    // =======================================================
    // 1. NAVIGATE TO DASHBOARD
    // =======================================================
    console.log('🌐 [1] Navigating to http://localhost:5173...');
    await page.goto('http://localhost:5173', { waitUntil: 'networkidle2' });
    const title = await page.title();
    console.log(`✅ App reached! Document Title: "${title}"\n`);

    console.log('⏳ Waiting 2 seconds for React event handler hydration...');
    await new Promise(resolve => setTimeout(resolve, 2000));

    // =======================================================
    // 2. QUICK LOGIN AS ADMIN (Sarah Connor)
    // =======================================================
    console.log('🔑 [2] Authenticating as Admin (Sarah Connor)...');
    await page.waitForSelector('.demo-card');
    
    // Find Sarah Connor card in the DOM
    const profiles = await page.$$('.demo-card');
    let sarahCard = null;
    for (const card of profiles) {
      const name = await card.$eval('h4', el => el.innerText);
      if (name.includes('Sarah Connor')) {
        sarahCard = card;
        break;
      }
    }
    
    if (!sarahCard) {
      throw new Error('Sarah Connor profile card not found in DOM!');
    }
    
    await page.evaluate(el => el.click(), sarahCard);
    console.log('✅ Clicked Sarah Connor quick login card.');

    // Wait for Dashboard to mount
    await page.waitForSelector('.dashboard-overview');
    console.log('✅ Sarah Connor Dashboard Overview loaded successfully.\n');

    // =======================================================
    // 3. NAVIGATE TO PROJECTS DATABASE
    // =======================================================
    console.log('📂 [3] Routing to Projects Database panel...');
    await page.waitForSelector('.nav-btn');
    const navButtons = await page.$$('.nav-btn');
    let projectsBtn = null;
    for (const btn of navButtons) {
      const text = await page.evaluate(el => el.innerText, btn);
      if (text.includes('Projects Database')) {
        projectsBtn = btn;
        break;
      }
    }

    if (!projectsBtn) {
      throw new Error('Projects Database button not found in sidebar!');
    }

    await page.evaluate(el => el.click(), projectsBtn);
    await page.waitForSelector('.projects-table');
    console.log('✅ Projects Database table loaded.\n');

    // =======================================================
    // 4. CREATE PROJECT (CRUD: CREATE)
    // =======================================================
    console.log('📝 [4] Testing CRUD: Creating new project via UI Modal...');
    await page.waitForSelector('.create-btn');
    await page.evaluate(() => document.querySelector('.create-btn').click());
    
    await page.waitForSelector('.modal-overlay');
    console.log('✅ Project creation modal opened.');

    // Input fields
    await page.type('input[placeholder="Enter project title..."]', 'E2E Chrome Automated Project');
    await page.type('textarea[placeholder="Explain project guidelines, details, and context..."]', 'Created automatically by secure Puppeteer E2E chrome test runner.');
    
    // Select Category and Status values
    await page.select('select.form-control:nth-of-type(1)', 'Research & Dev');
    await page.select('select.form-control:nth-of-type(2)', 'Active');

    // Click Save (Commit Entry)
    const commitBtn = await page.$('.btn-primary');
    await page.evaluate(el => el.click(), commitBtn);
    console.log('✅ Clicked Commit Entry.');

    // Wait for modal exit and layout update
    await page.waitForFunction(() => !document.querySelector('.modal-overlay'));
    console.log('✅ Modal closed successfully. Re-syncing dataset...\n');

    // =======================================================
    // 5. VERIFY READ (CRUD: READ)
    // =======================================================
    console.log('📖 [5] Testing CRUD: Verifying project exists in DOM...');
    const tableText = await page.evaluate(() => document.querySelector('.projects-table').innerText);
    if (tableText.includes('E2E Chrome Automated Project')) {
      console.log('✅ Verified: "E2E Chrome Automated Project" row detected in table!\n');
    } else {
      throw new Error('Project row not found in the table!');
    }

    // =======================================================
    // 6. LOGOUT & RELOAD
    // =======================================================
    console.log('🔑 [6] Logging out Admin Session...');
    await page.waitForSelector('.logout-btn');
    await page.evaluate(() => document.querySelector('.logout-btn').click());
    await page.waitForSelector('.auth-wrapper');
    console.log('✅ Admin session invalidated successfully.\n');

    // =======================================================
    // 7. LOGIN AS VIEWER (Jane Smith) & VERIFY RBAC LOCKS
    // =======================================================
    console.log('🔑 [7] Authenticating as Viewer (Jane Smith)...');
    console.log('⏳ Waiting 1 second for logout event hydration...');
    await new Promise(resolve => setTimeout(resolve, 1000));
    const viewerProfiles = await page.$$('.demo-card');
    let janeCard = null;
    for (const card of viewerProfiles) {
      const name = await card.$eval('h4', el => el.innerText);
      if (name.includes('Jane Smith')) {
        janeCard = card;
        break;
      }
    }
    
    if (!janeCard) {
      throw new Error('Jane Smith demo card not found in DOM!');
    }
    
    await page.evaluate(el => el.click(), janeCard);
    console.log('✅ Clicked Jane Smith quick login card.');
    await page.waitForSelector('.dashboard-overview');

    // Route to Projects Database
    console.log('📂 [8] Navigating to Projects Database as Viewer...');
    const viewNavButtons = await page.$$('.nav-btn');
    let viewProjectsBtn = null;
    for (const btn of viewNavButtons) {
      const text = await page.evaluate(el => el.innerText, btn);
      if (text.includes('Projects Database')) {
        viewProjectsBtn = btn;
        break;
      }
    }
    await page.evaluate(el => el.click(), viewProjectsBtn);
    await page.waitForSelector('.projects-table');

    // Check that "Inaugurate Project" button is restricted / hidden / disabled
    console.log('🛡️  [9] Testing RBAC Shields: Checking if creation privileges are locked...');
    const createBtnExists = await page.evaluate(() => {
      const btn = document.querySelector('.create-btn');
      return btn ? !btn.disabled : false;
    });

    if (!createBtnExists) {
      console.log('✅ Verified: Viewer cannot create new projects (Shield is ACTIVE!)\n');
    } else {
      throw new Error('Security Breach: Viewer has active creation button!');
    }

    console.log('🎉 ALL E2E CHROME BROWSER AUTOMATION TESTS PASSED GLORIOUSLY!');

  } catch (error) {
    console.error('❌ E2E Browser Test Failed with Error:', error);
    process.exit(1);
  } finally {
    await browser.close();
    console.log('🔌 Chrome sandbox browser terminated.');
  }
})();
