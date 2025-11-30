const { parentPort, workerData } = require('worker_threads');
const mongoose = require('mongoose');
const csv = require('csv-parser');
const fs = require('fs');
const path = require('path');

// Import models
const Agent = require('../models/Agent');
const User = require('../models/User');
const Account = require('../models/Account');
const LOB = require('../models/LOB');
const Carrier = require('../models/Carrier');
const Policy = require('../models/Policy');

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/insurance_db');

const processCSV = async (filePath) => {
  const results = [];
  const processedData = {
    agents: new Map(),
    users: new Map(),
    accounts: new Map(),
    lobs: new Map(),
    carriers: new Map(),
    policies: []
  };

  return new Promise((resolve, reject) => {
    fs.createReadStream(filePath)
      .pipe(csv())
      .on('data', (data) => {
        results.push(data);
      })
      .on('end', async () => {
        try {
          parentPort.postMessage({ type: 'progress', message: `Processing ${results.length} records...` });

          // Process unique agents
          for (const row of results) {
            if (row.agent && !processedData.agents.has(row.agent)) {
              processedData.agents.set(row.agent, {
                name: row.agent
              });
            }
          }

          // Process unique LOBs
          for (const row of results) {
            if (row.category_name && !processedData.lobs.has(row.category_name)) {
              processedData.lobs.set(row.category_name, {
                category_name: row.category_name
              });
            }
          }

          // Process unique carriers
          for (const row of results) {
            if (row.company_name && !processedData.carriers.has(row.company_name)) {
              processedData.carriers.set(row.company_name, {
                company_name: row.company_name
              });
            }
          }

          // Process unique accounts and users
          for (const row of results) {
            const userKey = `${row.firstname}-${row.dob}-${row.email}`;
            if (!processedData.users.has(userKey)) {
              processedData.users.set(userKey, {
                firstname: row.firstname,
                dob: new Date(row.dob),
                address: row.address,
                phone: row.phone,
                state: row.state,
                zip: row.zip,
                email: row.email,
                gender: row.gender,
                userType: row.userType,
                city: row.city,
                account_type: row.account_type
              });
            }

            if (row.account_name && !processedData.accounts.has(row.account_name)) {
              processedData.accounts.set(row.account_name, {
                account_name: row.account_name
              });
            }
          }

          // Save agents
          parentPort.postMessage({ type: 'progress', message: 'Saving agents...' });
          const agentDocs = await Agent.insertMany([...processedData.agents.values()]);
          const agentMap = new Map(agentDocs.map(agent => [agent.name, agent._id]));

          // Save LOBs
          parentPort.postMessage({ type: 'progress', message: 'Saving LOBs...' });
          const lobDocs = await LOB.insertMany([...processedData.lobs.values()]);
          const lobMap = new Map(lobDocs.map(lob => [lob.category_name, lob._id]));

          // Save carriers
          parentPort.postMessage({ type: 'progress', message: 'Saving carriers...' });
          const carrierDocs = await Carrier.insertMany([...processedData.carriers.values()]);
          const carrierMap = new Map(carrierDocs.map(carrier => [carrier.company_name, carrier._id]));

          // Save accounts
          parentPort.postMessage({ type: 'progress', message: 'Saving accounts...' });
          const accountDocs = await Account.insertMany([...processedData.accounts.values()]);
          const accountMap = new Map(accountDocs.map(account => [account.account_name, account._id]));

          // Save users and link to accounts
          parentPort.postMessage({ type: 'progress', message: 'Saving users...' });
          const userData = [...processedData.users.values()];
          const userDocs = await User.insertMany(userData);
          const userMap = new Map(userDocs.map(user => [`${user.firstname}-${user.dob}-${user.email}`, user._id]));

          // Prepare policies data
          parentPort.postMessage({ type: 'progress', message: 'Preparing policies...' });
          for (const row of results) {
            const userKey = `${row.firstname}-${row.dob}-${row.email}`;
            const policyData = {
              policy_number: row.policy_number,
              policy_start_date: new Date(row.policy_start_date),
              policy_end_date: new Date(row.policy_end_date),
              policy_mode: parseInt(row.policy_mode) || 0,
              premium_amount: parseFloat(row.premium_amount) || 0,
              premium_amount_written: parseFloat(row.premium_amount_written) || 0,
              policy_type: row.policy_type,
              csr: row.csr,
              agent: agentMap.get(row.agent),
              user: userMap.get(userKey),
              account: accountMap.get(row.account_name),
              lob: lobMap.get(row.category_name),
              carrier: carrierMap.get(row.company_name),
              hasActive_ClientPolicy: row.hasActive_ClientPolicy === 'true'
            };
            processedData.policies.push(policyData);
          }

          // Save policies
          parentPort.postMessage({ type: 'progress', message: 'Saving policies...' });
          await Policy.insertMany(processedData.policies);

          resolve({
            agents: agentDocs.length,
            users: userDocs.length,
            accounts: accountDocs.length,
            lobs: lobDocs.length,
            carriers: carrierDocs.length,
            policies: processedData.policies.length
          });

        } catch (error) {
          reject(error);
        }
      })
      .on('error', (error) => {
        reject(error);
      });
  });
};

// Start processing when worker receives message
processCSV(workerData.filePath)
  .then(result => {
    parentPort.postMessage({ type: 'complete', result });
  })
  .catch(error => {
    parentPort.postMessage({ type: 'error', error: error.message });
  });