
import { createClient } from '@supabase/supabase-js';
import fs from 'fs';
import path from 'path';

async function main() {
    console.log("Starting verification...");

    // 1. Load Env Vars
    const envPath = path.resolve(process.cwd(), '.env.local');
    if (!fs.existsSync(envPath)) {
        console.error(".env.local not found!");
        process.exit(1);
    }
    const envContent = fs.readFileSync(envPath, 'utf-8');
    const envVars: Record<string, string> = {};
    envContent.split('\n').forEach(line => {
        const [key, ...rest] = line.split('=');
        if (key && rest) {
            envVars[key.trim()] = rest.join('=').trim().replace(/^["']|["']$/g, ''); // Remove quotes
        }
    });

    const supabaseUrl = envVars['NEXT_PUBLIC_SUPABASE_URL'];
    const supabaseKey = envVars['SUPABASE_SERVICE_ROLE_KEY'] || envVars['NEXT_PUBLIC_SUPABASE_ANON_KEY'];

    if (!supabaseUrl || !supabaseKey) {
        console.error("Missing Supabase credentials in .env.local");
        process.exit(1);
    }

    // 2. Connect to Supabase
    const supabase = createClient(supabaseUrl, supabaseKey);

    // 3. Get TickTick Token
    // Assuming table 'integrations' has columns: user_id, provider, access_token...
    // We'll just grab the first one for 'ticktick'
    const { data: integrations, error: dbError } = await supabase
        .from('integrations')
        .select('*')
        .eq('provider', 'ticktick')
        .limit(1);

    if (dbError || !integrations || integrations.length === 0) {
        console.error("Failed to find TickTick integration:", dbError);
        process.exit(1);
    }

    const token = integrations[0].access_token;
    console.log("Found TickTick token.");

    // 4. List Tasks (Inbox)
    // We need to find "test complete" task.
    // Try inbox first.
    console.log("Fetching tasks from Inbox...");
    const inboxStart = await fetch('https://api.ticktick.com/open/v1/project/inbox/data', {
        headers: { Authorization: `Bearer ${token}` }
    });

    if (!inboxStart.ok) {
        console.error("Failed to fetch inbox:", await inboxStart.text());
        // Try generic project list?
    }

    let tasks = [];
    try {
        const data = await inboxStart.json();
        tasks = data.tasks || [];
    } catch (e) {
        console.log("Inbox empty or error parsing");
    }

    // Also try to list all projects to find it if not in inbox
    if (tasks.length === 0 || !tasks.find((t: any) => t.title.toLowerCase().includes('test complete'))) {
        console.log("Not found in inbox, fetching all projects...");
        const projectsResp = await fetch('https://api.ticktick.com/open/v1/project', {
            headers: { Authorization: `Bearer ${token}` }
        });
        const projects = await projectsResp.json();
        for (const proj of projects) {
            const pDataResp = await fetch(`https://api.ticktick.com/open/v1/project/${proj.id}/data`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            const pData = await pDataResp.json();
            if (pData.tasks) {
                tasks.push(...pData.tasks);
            }
        }
    }

    const targetTask = tasks.find((t: any) => t.title.toLowerCase().includes('test complete'));

    if (!targetTask) {
        console.error("Task 'test complete' not found!");
        console.log("Available tasks:", tasks.map((t: any) => t.title).join(', '));
        process.exit(1);
    }

    console.log(`Found target task: ${targetTask.title} (ID: ${targetTask.id}, Project: ${targetTask.projectId})`);

    // 5. Complete Task
    console.log("Attempting to complete task...");
    const completeResp = await fetch(`https://api.ticktick.com/open/v1/project/${targetTask.projectId}/task/${targetTask.id}/complete`, {
        method: "POST",
        headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
        },
    });

    if (!completeResp.ok) {
        console.error("Failed to complete task:", completeResp.status, await completeResp.text());
        process.exit(1);
    }

    // Check handling of empty body
    const text = await completeResp.text();
    console.log("Complete Response Status:", completeResp.status);
    console.log("Complete Response Body:", text);

    if (completeResp.status === 200 || completeResp.status === 204) {
        console.log("SUCCESS: Task completed successfully.");
    } else {
        console.error("Unexpected status code.");
    }
}

main().catch(console.error);
