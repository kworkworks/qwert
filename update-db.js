import { exec } from 'child_process';

// Function to execute command
function runCommand(command) {
  return new Promise((resolve, reject) => {
    exec(command, (error, stdout, stderr) => {
      if (error) {
        console.error(`Error: ${error.message}`);
        return reject(error);
      }
      if (stderr) {
        console.error(`stderr: ${stderr}`);
      }
      console.log(`stdout: ${stdout}`);
      resolve(stdout);
    });
  });
}

// Run db:push with automatic input
async function runDbPush() {
  try {
    // Use the bash yes command to automatically answer prompts with "n" (no)
    await runCommand('yes n | npm run db:push');
    console.log('Database updated successfully!');
  } catch (error) {
    console.error('Failed to update database:', error);
  }
}

// Execute the function
runDbPush();
