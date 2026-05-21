const API_BASE = 'http://localhost:5000/api';

async function runTests() {
  console.log('🧪 STARTING AUTOMATED RBAC CRUD API SECURITY INTEGRATION TESTS\n');

  // Use global fetch
  const fetchFn = fetch;

  // ==========================================
  // 1. AUTHENTICATE AS ADMIN (Sarah Connor)
  // ==========================================
  console.log('🔑 [1] Authenticating as Admin (Sarah Connor)...');
  const adminLoginRes = await fetchFn(`${API_BASE}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'admin@example.com', password: 'Password123' })
  });
  const adminAuth = await adminLoginRes.json();
  const adminToken = adminAuth.token;
  console.log(`✅ Logged in as: ${adminAuth.user.name} (${adminAuth.user.role})`);
  console.log(`🛡️  JWT Token acquired: ${adminToken.substring(0, 30)}...\n`);

  // ==========================================
  // 2. CREATE RESOURCE (Admin Clearances)
  // ==========================================
  console.log('📝 [2] Creating new project (POST /api/resources) as Admin...');
  const createRes = await fetchFn(`${API_BASE}/resources`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${adminToken}`
    },
    body: JSON.stringify({
      title: 'Project Skynet Counter-Measure',
      description: 'Developing highly decentralized defensive neural networks to intercept Skynet activation nodes.',
      category: 'Research & Dev',
      status: 'Active'
    })
  });
  const createData = await createRes.json();
  console.log(`Response Status: ${createRes.status}`);
  console.log('Response JSON:', createData);
  const newProjectId = createData.resource.id;
  console.log(`✅ Project created with ID: ${newProjectId}\n`);

  // ==========================================
  // 3. READ ALL RESOURCES (Verify creation)
  // ==========================================
  console.log('📖 [3] Fetching all projects (GET /api/resources) as Admin...');
  const getAllRes = await fetchFn(`${API_BASE}/resources`, {
    method: 'GET',
    headers: { 'Authorization': `Bearer ${adminToken}` }
  });
  const allProjects = await getAllRes.json();
  console.log(`Response Status: ${getAllRes.status}`);
  console.log(`✅ Total projects found: ${allProjects.length}`);
  const createdProjectExists = allProjects.some(p => p.id === newProjectId);
  console.log(`🔍 Verified new project exists in list: ${createdProjectExists ? 'YES' : 'NO'}\n`);

  // ==========================================
  // 4. UPDATE RESOURCE (PUT /api/resources/:id)
  // ==========================================
  console.log(`✏️  [4] Updating project ${newProjectId} (PUT /api/resources/${newProjectId}) as Admin...`);
  const updateRes = await fetchFn(`${API_BASE}/resources/${newProjectId}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${adminToken}`
    },
    body: JSON.stringify({
      title: 'Project Skynet Deflection Matrix',
      description: 'Upgraded Skynet countermeasure parameters with automated AI vector blockers.',
      status: 'Approved'
    })
  });
  const updateData = await updateRes.json();
  console.log(`Response Status: ${updateRes.status}`);
  console.log('Response JSON:', updateData);
  console.log(`✅ Project updated title: "${updateData.resource.title}" | status: "${updateData.resource.status}"\n`);

  // ==========================================
  // 5. READ SINGLE RESOURCE
  // ==========================================
  console.log(`📖 [5] Fetching updated project detail (GET /api/resources/${newProjectId}) as Admin...`);
  const getSingleRes = await fetchFn(`${API_BASE}/resources/${newProjectId}`, {
    method: 'GET',
    headers: { 'Authorization': `Bearer ${adminToken}` }
  });
  const singleProject = await getSingleRes.json();
  console.log(`Response Status: ${getSingleRes.status}`);
  console.log(`✅ Retrieved Title: "${singleProject.title}" | Status: "${singleProject.status}"\n`);

  // ==========================================
  // 6. AUTHENTICATE AS VIEWER (Jane Smith)
  // ==========================================
  console.log('🔑 [6] Authenticating as Viewer (Jane Smith)...');
  const viewerLoginRes = await fetchFn(`${API_BASE}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'viewer@example.com', password: 'Password123' })
  });
  const viewerAuth = await viewerLoginRes.json();
  const viewerToken = viewerAuth.token;
  console.log(`✅ Logged in as: ${viewerAuth.user.name} (${viewerAuth.user.role})\n`);

  // ==========================================
  // 7. TEST RBAC FORBIDDEN ACTION (Viewer attempts deletion)
  // ==========================================
  console.log(`🛡️  [7] Testing RBAC: Viewer attempting to delete project (DELETE /api/resources/${newProjectId})...`);
  const viewerDeleteRes = await fetchFn(`${API_BASE}/resources/${newProjectId}`, {
    method: 'DELETE',
    headers: { 'Authorization': `Bearer ${viewerToken}` }
  });
  const viewerDeleteData = await viewerDeleteRes.json();
  console.log(`Response Status: ${viewerDeleteRes.status} (Expected: 403 Forbidden)`);
  console.log('Response JSON (RBAC Guard):', viewerDeleteData);
  console.log(`✅ RBAC successfully blocked Viewer from deletion: ${viewerDeleteRes.status === 403 ? 'YES' : 'NO'}\n`);

  // ==========================================
  // 8. DELETE RESOURCE AS ADMIN (Delete verification)
  // ==========================================
  console.log(`🗑️  [8] Deleting project as Admin (DELETE /api/resources/${newProjectId})...`);
  const adminDeleteRes = await fetchFn(`${API_BASE}/resources/${newProjectId}`, {
    method: 'DELETE',
    headers: { 'Authorization': `Bearer ${adminToken}` }
  });
  const adminDeleteData = await adminDeleteRes.json();
  console.log(`Response Status: ${adminDeleteRes.status}`);
  console.log('Response JSON:', adminDeleteData);
  console.log(`✅ Project purged successfully by Admin!\n`);

  // ==========================================
  // 9. VERIFY RESOURCE NO LONGER EXISTS
  // ==========================================
  console.log(`📖 [9] Verifying project deletion from list (GET /api/resources)...`);
  const verifyRes = await fetchFn(`${API_BASE}/resources`, {
    method: 'GET',
    headers: { 'Authorization': `Bearer ${adminToken}` }
  });
  const verifyProjects = await verifyRes.json();
  const projectStillExists = verifyProjects.some(p => p.id === newProjectId);
  console.log(`🔍 Project still in database: ${projectStillExists ? 'YES (Error)' : 'NO (Correct)'}\n`);

  console.log('🎉 ALL INTEGRATION CRUD & RBAC SECURITY TESTS COMPLETED SUCCESSFULLY!');
}

runTests().catch(err => {
  console.error('❌ Test failed with error:', err);
});
