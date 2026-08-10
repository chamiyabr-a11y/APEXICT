window.AdminTabSandboxMgmt = {
    init(container) {
        this.render(container);
    },
    
    render(container) {
        const targetContainer = container || document.getElementById('panel-sandbox-mgmt');
        if (!targetContainer) return;

        const html = `
            <div class="flex justify-between items-center mb-4">
                <h2>Code Sandbox Presets & Templates</h2>
                <button class="btn btn-primary" onclick="window.uiUtils.showToast('Template preset saved!', 'success')">
                    <i class="fa-solid fa-plus"></i> New Preset
                </button>
            </div>

            <div class="grid grid-cols-2 gap-4 mb-6">
                <div class="card">
                    <div class="card-header flex justify-between items-center">
                        <h3 class="card-title">Python Basics Template</h3>
                        <span class="badge badge-primary">PYTHON</span>
                    </div>
                    <div class="card-body">
                        <pre style="background:var(--bg-main);padding:12px;border-radius:8px;color:#38bdf8;font-family:var(--font-mono);font-size:0.85rem;"># Python Loops Starter
for i in range(1, 6):
    print("Item #", i)</pre>
                    </div>
                </div>

                <div class="card">
                    <div class="card-header flex justify-between items-center">
                        <h3 class="card-title">SQL SELECT Query Template</h3>
                        <span class="badge badge-success">SQL</span>
                    </div>
                    <div class="card-body">
                        <pre style="background:var(--bg-main);padding:12px;border-radius:8px;color:#4ade80;font-family:var(--font-mono);font-size:0.85rem;">SELECT student_name, course, xp 
FROM students 
WHERE xp > 100;</pre>
                    </div>
                </div>
            </div>
        `;

        targetContainer.innerHTML = html;
    }
};
