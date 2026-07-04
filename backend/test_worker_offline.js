async function runWorkerTests() {
  console.log('--- STARTING CARGOSPHERE WORKER PORTAL MOCK TESTING ---');

  const baseURL = 'http://localhost:5000/api';
  let token = '';

  // Helper for requests
  const apiCall = async (endpoint, options = {}) => {
    const url = `${baseURL}${endpoint}`;
    const headers = {
      'Content-Type': 'application/json',
      ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
      ...(options.headers || {})
    };
    const res = await fetch(url, {
      ...options,
      headers
    });
    
    let data = null;
    try {
      data = await res.json();
    } catch (e) {}
    
    return {
      status: res.status,
      data
    };
  };

  // 1. Authenticate as Manager to optimize shipment first
  console.log('⚡ Logging in as Manager...');
  const managerLogin = await apiCall('/auth/login', {
    method: 'POST',
    body: JSON.stringify({
      email: 'manager@cargosphere.com',
      password: 'admin123',
      role: 'manager'
    })
  });

  if (managerLogin.status !== 200 || !managerLogin.data.token) {
    console.error('❌ Manager login failed:', managerLogin.data);
    process.exit(1);
  }
  token = managerLogin.data.token;
  console.log('✅ Manager logged in successfully!');

  // Fetch shipments to optimize
  const listRes = await apiCall('/shipments');
  const shipments = listRes.data.shipments || [];
  const testShipment = shipments.find(s => s.status === 'Planning' || s.status === 'Loading Plan Generated');
  if (!testShipment) {
    console.error('❌ No planning shipment found.');
    process.exit(1);
  }
  const shipmentId = testShipment._id;
  const shipmentCode = testShipment.shipmentId;
  console.log(`👉 Optimizing Shipment: ${shipmentCode} (ID: ${shipmentId})`);

  // Generate 3D Loading Plan
  const optimizeRes = await apiCall(`/shipments/${shipmentId}/generate-plan`, {
    method: 'POST'
  });
  if (optimizeRes.status !== 200) {
    console.error('❌ Failed to optimize loading plan:', optimizeRes.data);
    process.exit(1);
  }
  console.log('✅ 3D Loading Plan optimized by Manager!');

  // 2. Authenticate as Worker
  console.log('⚡ Logging in as Worker...');
  const workerLogin = await apiCall('/auth/login', {
    method: 'POST',
    body: JSON.stringify({
      email: 'worker@cargosphere.com',
      password: 'worker123',
      role: 'worker'
    })
  });

  if (workerLogin.status !== 200 || !workerLogin.data.token) {
    console.error('❌ Worker login failed:', workerLogin.data);
    process.exit(1);
  }
  token = workerLogin.data.token;
  console.log('✅ Worker logged in successfully!');

  // 3. Fetch assigned shipments as Worker
  const shipmentsRes = await apiCall('/loading-sessions/assigned');
  if (shipmentsRes.status !== 200 || !shipmentsRes.data.success) {
    console.error('❌ Failed to fetch assigned shipments:', shipmentsRes.data);
    process.exit(1);
  }
  console.log(`✅ Worker assigned shipments loaded.`);

  // Re-fetch details to get packed items
  const detailsRes = await apiCall(`/loading-sessions/${shipmentId}`);
  const packedItems = detailsRes.data.shipment.loadingPlan.packedItems || [];
  console.log(`📦 Loaded packed items count: ${packedItems.length}`);
  if (packedItems.length === 0) {
    console.error('❌ No packed items found in the loading plan.');
    process.exit(1);
  }

  // 4. Start Loading Session
  const startRes = await apiCall(`/loading-sessions/${shipmentId}/start`, {
    method: 'POST'
  });
  if (startRes.status !== 200 || !startRes.data.success) {
    console.error('❌ Failed to start loading session:', startRes.data);
    process.exit(1);
  }
  console.log('✅ Loading session started successfully!');

  // 5. Retrieve state and get expected next item
  const stateRes = await apiCall(`/loading-sessions/${shipmentId}`);
  if (stateRes.status !== 200) {
    console.error('❌ Failed to get session state:', stateRes.data);
    process.exit(1);
  }
  const nextExpectedItem = stateRes.data.progress.nextGroupItems[0];
  console.log(`🔍 Next expected item to scan: SKU = ${nextExpectedItem.sku}, BoxLabel = ${nextExpectedItem.boxLabel || nextExpectedItem.sku + '-1'}`);

  // 6. Scan INCORRECT code (should fail verification)
  console.log('⚡ Simulating scanner verification with WRONG barcode...');
  const incorrectScanRes = await apiCall(`/loading-sessions/${shipmentId}/scan`, {
    method: 'POST',
    body: JSON.stringify({
      scannedCode: 'BAR-WRONG-SKU-999'
    })
  });

  if (incorrectScanRes.status === 400 && !incorrectScanRes.data.match) {
    console.log('✅ Correctly rejected mismatched barcode (400 Bad Request):', incorrectScanRes.data.message);
  } else {
    console.error('❌ Failed: Server did not reject mismatched barcode. Response status:', incorrectScanRes.status);
    process.exit(1);
  }

  // 7. Scan CORRECT code (should pass verification)
  console.log('⚡ Simulating scanner verification with CORRECT barcode...');
  const correctScanRes = await apiCall(`/loading-sessions/${shipmentId}/scan`, {
    method: 'POST',
    body: JSON.stringify({
      scannedCode: `BAR-${nextExpectedItem.sku}`
    })
  });

  if (correctScanRes.status === 200 && correctScanRes.data.match) {
    console.log('✅ Successfully verified scanned barcode:', correctScanRes.data.expectedItem.sku);
  } else {
    console.error('❌ Failed: Verification rejected correct barcode.', correctScanRes.data);
    process.exit(1);
  }

  // 8. Locate Box Details
  console.log(`⚡ Testing warehouse locator for SKU ${nextExpectedItem.sku}...`);
  const findBoxRes = await apiCall(`/loading-sessions/find-box?sku=${nextExpectedItem.sku}`);
  if (findBoxRes.status === 200 && findBoxRes.data.success) {
    const loc = findBoxRes.data.product.warehouseLocation;
    console.log(`✅ Located item at Zone: ${loc.zone}, Rack: ${loc.rack}, Shelf: ${loc.shelf}`);
  } else {
    console.error('❌ Failed to retrieve warehouse locator details:', findBoxRes.data);
    process.exit(1);
  }

  // 9. Confirm Placement
  console.log('⚡ Simulating placement confirmation...');
  const placeRes = await apiCall(`/loading-sessions/${shipmentId}/place`, {
    method: 'POST',
    body: JSON.stringify({
      boxLabel: correctScanRes.data.expectedItem.boxLabel
    })
  });

  if (placeRes.status === 200 && placeRes.data.success) {
    console.log(`✅ Box placement confirmed. Loading progress: ${placeRes.data.progress.percentage}%`);
  } else {
    console.error('❌ Failed to confirm box placement:', placeRes.data);
    process.exit(1);
  }

  // 10. Check history feed
  console.log('⚡ Checking master log history feed...');
  const historyRes = await apiCall('/loading-sessions/history');
  if (historyRes.status === 200 && historyRes.data.success) {
    const lastLog = historyRes.data.logs[0];
    console.log(`✅ Last activity log retrieved: "${lastLog.message}" by ${lastLog.workerName}`);
  } else {
    console.error('❌ Failed to retrieve activity logs:', historyRes.data);
    process.exit(1);
  }

  console.log('\n🎉 --- ALL WORKER AND SCANNER MOCK TESTS PASSED SUCCESSFULLY ---');
}

runWorkerTests();
