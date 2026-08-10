/**
 * Apex ICT Academy — Interactive Student User Guide Modal (Sinhala & English)
 * Exclusively tailored for Student Portal Users.
 */
window.StudentGuideModal = {
    currentTab: 'st-courses-section',

    show() {
        const modalRoot = document.getElementById('student-modal-root') || document.body;
        
        // Remove existing overlay if any
        document.getElementById('student-guide-modal-overlay')?.remove();

        const modalHtml = `
            <div id="student-guide-modal-overlay" style="position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(15, 23, 42, 0.85); backdrop-filter: blur(8px); z-index: 99999; display: flex; align-items: center; justify-content: center; padding: 1.5rem; box-sizing: border-box; animation: fadeIn 0.25s ease;">
                <div style="background: var(--bg-surface, #1e293b); border: 1px solid var(--border-color, rgba(255,255,255,0.1)); border-radius: 20px; width: 100%; max-width: 860px; height: 85vh; display: flex; flex-direction: column; overflow: hidden; box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5); color: var(--text-primary, #f8fafc);">
                    
                    <!-- MODAL HEADER -->
                    <div style="padding: 1.5rem 2rem; background: linear-gradient(135deg, rgba(79,70,229,0.2), rgba(16,185,129,0.2)); border-bottom: 1px solid var(--border-color, rgba(255,255,255,0.1)); display: flex; justify-content: space-between; align-items: center;">
                        <div style="display: flex; align-items: center; gap: 1rem;">
                            <div style="width: 46px; height: 46px; border-radius: 12px; background: linear-gradient(135deg, #4f46e5, #10b981); display: flex; align-items: center; justify-content: center; font-size: 1.4rem; color: white; box-shadow: 0 4px 14px rgba(79,70,229,0.4);">
                                📖
                            </div>
                            <div>
                                <h2 style="margin: 0; font-size: 1.35rem; font-weight: 800; background: linear-gradient(135deg, #ffffff, #cbd5e1); -webkit-background-clip: text; -webkit-text-fill-color: transparent;">ශිෂ්‍ය පරිශීලක අත්පොත (Student User Guide)</h2>
                                <p style="margin: 0.2rem 0 0 0; font-size: 0.85rem; color: var(--text-muted, #94a3b8);">Apex ICT Student Portal භාවිතා කිරීම සඳහා වන සම්පූර්ණ උපදෙස් මාලාව</p>
                            </div>
                        </div>
                        <button onclick="document.getElementById('student-guide-modal-overlay').remove()" style="background: rgba(255,255,255,0.1); border: 1px solid rgba(255,255,255,0.15); color: white; width: 36px; height: 36px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 1.2rem; cursor: pointer; transition: all 0.2s;">&times;</button>
                    </div>

                    <!-- SEARCH & SUBNAV BAR -->
                    <div style="padding: 0.85rem 1.5rem; background: var(--bg-surface-elevated, #0f172a); border-bottom: 1px solid var(--border-color, rgba(255,255,255,0.1)); display: flex; justify-content: space-between; align-items: center; gap: 0.8rem; flex-wrap: wrap;">
                        <div style="display: flex; gap: 0.4rem; flex-wrap: wrap;">
                            <button class="st-ug-tab-btn" data-tab="st-courses-section" onclick="window.StudentGuideModal.switchTab('st-courses-section')" style="padding: 0.45rem 0.9rem; border-radius: 8px; border: none; font-weight: 700; font-size: 0.8rem; cursor: pointer; transition: all 0.2s;">🎓 Courses & Zoom</button>
                            <button class="st-ug-tab-btn" data-tab="st-payments-section" onclick="window.StudentGuideModal.switchTab('st-payments-section')" style="padding: 0.45rem 0.9rem; border-radius: 8px; border: none; font-weight: 700; font-size: 0.8rem; cursor: pointer; transition: all 0.2s;">💳 Slip Upload & Access</button>
                            <button class="st-ug-tab-btn" data-tab="st-quizzes-section" onclick="window.StudentGuideModal.switchTab('st-quizzes-section')" style="padding: 0.45rem 0.9rem; border-radius: 8px; border: none; font-weight: 700; font-size: 0.8rem; cursor: pointer; transition: all 0.2s;">🧠 Quizzes & Certificates</button>
                            <button class="st-ug-tab-btn" data-tab="st-notes-section" onclick="window.StudentGuideModal.switchTab('st-notes-section')" style="padding: 0.45rem 0.9rem; border-radius: 8px; border: none; font-weight: 700; font-size: 0.8rem; cursor: pointer; transition: all 0.2s;">📝 Smart Notes & Labs</button>
                            <button class="st-ug-tab-btn" data-tab="st-profile-section" onclick="window.StudentGuideModal.switchTab('st-profile-section')" style="padding: 0.45rem 0.9rem; border-radius: 8px; border: none; font-weight: 700; font-size: 0.8rem; cursor: pointer; transition: all 0.2s;">👤 Profile & Rewards</button>
                        </div>
                        <input type="text" id="st-ug-search-input" placeholder="🔍 Search guide..." onkeyup="window.StudentGuideModal.filterContent(this.value)" style="background: rgba(255,255,255,0.06); border: 1px solid var(--border-color, rgba(255,255,255,0.15)); color: white; border-radius: 8px; padding: 0.45rem 0.8rem; font-size: 0.8rem; width: 170px;">
                    </div>

                    <!-- MODAL BODY CONTENT -->
                    <div style="padding: 1.75rem 2rem; overflow-y: auto; flex: 1; font-size: 0.925rem; line-height: 1.7;" id="st-ug-body">
                        
                        <!-- TAB 1: COURSES & LIVE CLASSES -->
                        <div class="st-ug-panel" id="st-ug-panel-st-courses-section">
                            <h3 style="color: #38bdf8; font-weight: 800; font-size: 1.15rem; margin-top: 0; display: flex; align-items: center; gap: 0.5rem;">
                                🎓 1. පාඨමාලා, වීඩියෝ සහ සජීවී Zoom පන්ති (Courses & Live Classes)
                            </h3>
                            
                            <h4 style="color: #818cf8; font-weight: 700; margin-top: 1.25rem; font-size: 0.95rem;">A. පාඨමාලා වීඩියෝ නරඹන්නේ කෙසේද?</h4>
                            <ol style="padding-left: 1.25rem; margin: 0.4rem 0 1.25rem 0;">
                                <li>Sidebar menu එකෙන් <strong>My Learning & Live (Courses)</strong> වෙත යන්න.</li>
                                <li>ඔබ Unlock කර ඇති පාඨමාලා මාසය (Monthly Module) ඉදිරියෙන් ඇති <strong><i class="fas fa-play-circle"></i> Watch Lessons</strong> බොත්තම ක්ලික් කරන්න.</li>
                                <li>එවිට එම මාසයට අදාළ වීඩියෝ දේශන (Recorded Lectures) සහ PDF නිබන්ධන (Handouts) ලැයිස්තුව දිස්වේ. වීඩියෝව මත ක්ලික් කර නැරඹිය හැක.</li>
                            </ol>

                            <h4 style="color: #818cf8; font-weight: 700; margin-top: 1.25rem; font-size: 0.95rem;">B. සජීවී Zoom පන්තියට සම්බන්ධ වන්නේ කෙසේද?</h4>
                            <ol style="padding-left: 1.25rem; margin: 0.4rem 0 1.25rem 0;">
                                <li>පන්තිය පැවැත්වෙන දිනයේ ගුරුතුමා Live Class එක ආරම්භ කළ පසු ඔබේ Dashboard එකෙහි උඩින්ම <strong>"🔴 Dynamic Stream Terminal Is Active!"</strong> ලෙස දිලිසෙන බැනරයක් මතු වේ.</li>
                                <li>එහි ඇති <strong>Connect Terminal Now</strong> හෝ <strong>Join Zoom Class</strong> බොත්තම ක්ලික් කිරීමෙන් සෘජුවම සූම් පන්තියට එකතු විය හැක.</li>
                            </ol>
                        </div>

                        <!-- TAB 2: SLIP UPLOAD & PAYMENT -->
                        <div class="st-ug-panel" id="st-ug-panel-st-payments-section" style="display:none;">
                            <h3 style="color: #34d399; font-weight: 800; font-size: 1.15rem; margin-top: 0;">
                                💳 2. ගෙවීම් රිසිට්පත් Upload කිරීම සහ පාඨමාලා අගුළු හැරීම (Payments & Slips)
                            </h3>
                            
                            <h4 style="color: #818cf8; font-weight: 700; margin-top: 1.25rem; font-size: 0.95rem;">A. බැංකු ගිණුම් විස්තර:</h4>
                            <div style="background: rgba(16,185,129,0.1); border: 1px solid rgba(16,185,129,0.3); border-radius: 10px; padding: 1rem; margin: 0.5rem 0 1.25rem 0;">
                                🏦 <strong>Bank of Ceylon (BOC)</strong><br>
                                Account Name: <strong>Apex ICT Academy</strong><br>
                                Account Number: <strong>0123456789</strong><br>
                                Branch: <strong>Colombo Main Branch</strong>
                            </div>

                            <h4 style="color: #818cf8; font-weight: 700; margin-top: 1.25rem; font-size: 0.95rem;">B. රිසිට්පත යොමු කරන ආකාරය (How to upload payment slip):</h4>
                            <ol style="padding-left: 1.25rem; margin: 0.4rem 0 1.25rem 0;">
                                <li><strong>ක්‍රමය 1:</strong> Courses පිටුවේ Locked Module එකක් ඉදිරියෙන් ඇති <strong>Apply & Pay</strong> ක්ලික් කරන්න.</li>
                                <li><strong>ක්‍රමය 2:</strong> Sidebar menu එකෙන් <strong>Assignments & Slips</strong> වෙත ගොස් <strong>Bank Slips & Ledger</strong> ටැබ් එක තෝරන්න.</li>
                                <li>ඔබ මුදල් ගෙවූ පාඨමාලාව, මාසය සහ ගෙවූ මුදල (LKR) ඇතුළත් කරන්න.</li>
                                <li><strong>📷 Upload Bank Slip Image:</strong> කොටුව ක්ලික් කර ඔබේ දුරකථනයෙන් හෝ පරිගණකයෙන් ලබාගත් බැංකු රිසිට්පතේ ඡායාරූපය (Receipt Photo) තෝරන්න.</li>
                                <li><strong>Submit Slip</strong> ක්ලික් කර යොමු කරන්න.</li>
                            </ol>

                            <h4 style="color: #818cf8; font-weight: 700; margin-top: 1.25rem; font-size: 0.95rem;">C. Approval Status සහ රිසිට්පත නැරඹීම:</h4>
                            <ul style="padding-left: 1.25rem; margin: 0.4rem 0 1.25rem 0;">
                                <li>රිසිට්පත යොමු කළ පසු ඔබේ Ledger එකෙහි <strong>Pending Review</strong> ලෙස දිස්වේ.</li>
                                <li>Admin / Co-Admin විසින් රිසිට්පත පරීක්ෂා කර Approve කළ පසු Status එක <strong>Approved</strong> වී පාඨමාලාව ඉබේම Unlock වේ.</li>
                                <li>ඔබ Upload කළ රිසිට්පතේ ඡායාරූපය නැරඹීමට Ledger එකෙහි ඇති <strong>👁️ View Image</strong> බොත්තම ක්ලික් කරන්න.</li>
                            </ul>
                        </div>

                        <!-- TAB 3: QUIZZES & CERTIFICATES -->
                        <div class="st-ug-panel" id="st-ug-panel-st-quizzes-section" style="display:none;">
                            <h3 style="color: #f472b6; font-weight: 800; font-size: 1.15rem; margin-top: 0;">
                                🧠 3. MCQ විභාග සහ සහතික පත්‍ර ලබා ගැනීම (Quizzes & Certificates)
                            </h3>
                            
                            <ol style="padding-left: 1.25rem; margin: 0.5rem 0 1.25rem 0;">
                                <li>Sidebar menu එකෙන් <strong>Assignments & Slips</strong> වෙත ගොස් <strong>Online Quizzes</strong> ටැබ් එක තෝරන්න.</li>
                                <li>අදාළ MCQ ප්‍රශ්න පත්‍රය ඉදිරියෙන් ඇති <strong>🚀 Start Quiz Now</strong> ක්ලික් කරන්න.</li>
                                <li>නියමිත කාල ගණකය (Timer) අවසන් වීමට පෙර සියලුම ප්‍රශ්න වලට පිළිතුරු සපයා <strong>Submit Quiz</strong> ක්ලික් කරන්න.</li>
                                <li>සෑම සාර්ථක Quiz එකකටම ඔබට <strong>+50 XP</strong> අමතර ලකුණු හිමිවේ.</li>
                                <li><strong>Claim Certificate:</strong> ඔබ යම් විභාගයකින් <strong>80% ක් හෝ ඊට වැඩි ලකුණු</strong> ලබා ගත් විට, ප්‍රතිඵල පැනලයේ <strong>Claim Certificate</strong> බොත්තම දිස්වේ. එය ක්ලික් කළ විට ඔබේ නම සහ විභාගයේ නම සඳහන් වූ ආකර්ෂණීය සහතික පත්‍රයක් (PNG) Download වේ.</li>
                            </ol>
                        </div>

                        <!-- TAB 4: SMART NOTES & LABS -->
                        <div class="st-ug-panel" id="st-ug-panel-st-notes-section" style="display:none;">
                            <h3 style="color: #c084fc; font-weight: 800; font-size: 1.15rem; margin-top: 0;">
                                📝 4. Smart Study Notes සහ Interactive ICT Labs
                            </h3>
                            
                            <h4 style="color: #818cf8; font-weight: 700; margin-top: 1.25rem; font-size: 0.95rem;">A. Smart Study Notes (වීඩියෝ බලන අතරතුර සටහන් තබා ගැනීම):</h4>
                            <ul style="padding-left: 1.25rem; margin: 0.4rem 0 1.25rem 0;">
                                <li>වීඩියෝ දේශනයක් ධාවනය වන අතරතුර ඔබට වැදගත් වන කරුණක් දුටු විට, දකුණු පස ඇති Smart Notes කොටුවේ සටහන ලියා <strong>"+"</strong> ක්ලික් කරන්න.</li>
                                <li>එම සටහන වීඩියෝවේ නිශ්චිත වේලාව (Timestamp) සමඟ සුරැකෙන අතර, පසුව වේලාව මත ක්ලික් කළ විට වීඩියෝව එම ස්ථානයටම ස්වයංක්‍රීයව ධාවනය වේ.</li>
                            </ul>

                            <h4 style="color: #818cf8; font-weight: 700; margin-top: 1.25rem; font-size: 0.95rem;">B. Interactive ICT Labs & Code Sandbox:</h4>
                            <ul style="padding-left: 1.25rem; margin: 0.4rem 0 1.25rem 0;">
                                <li><strong>Interactive ICT Labs</strong> ටැබ් එකෙන් Python Programming, HTML/CSS Web Design, Logic Gates Playground, සහ SQL Database queries ඔබේ බ්‍රවුසරයේදීම Run කර පරික්ෂා කළ හැක.</li>
                            </ul>
                        </div>

                        <!-- TAB 5: PROFILE & REWARDS -->
                        <div class="st-ug-panel" id="st-ug-panel-st-profile-section" style="display:none;">
                            <h3 style="color: #f59e0b; font-weight: 800; font-size: 1.15rem; margin-top: 0;">
                                👤 5. Profile තොරතුරු වෙනස් කිරීම සහ XP Rewards
                            </h3>
                            
                            <ul style="padding-left: 1.25rem; margin: 0.4rem 0 1.25rem 0;">
                                <li><strong>Profile වෙනස් කිරීම:</strong> <strong>Profile & Settings</strong> වෙත ගොස් <strong>Edit Profile</strong> ක්ලික් කිරීමෙන් ඔබේ නම, දුරකථන අංකය සහ මුරපදය (Password) වෙනස් කළ හැක.</li>
                                <li><strong>XP Levels & Leaderboard:</strong> වීඩියෝ නැරඹීම, Quizzes කිරීම සහ Slip Approve කර ගැනීම මගින් එකතු වන XP අනුව ඔබේ Level එක වැඩිවන අතර <strong>Leaderboard & Rewards</strong> ටැබ් එකෙන් ඔබේ ශ්‍රේණිගත කිරීම (Rank) බලාගත හැක.</li>
                            </ul>
                        </div>

                    </div>

                    <!-- MODAL FOOTER -->
                    <div style="padding: 1rem 2rem; background: var(--bg-surface-elevated, #0f172a); border-top: 1px solid var(--border-color, rgba(255,255,255,0.1)); display: flex; justify-content: space-between; align-items: center; font-size: 0.85rem; color: var(--text-muted, #94a3b8);">
                        <div>⚡ <strong>Apex ICT Academy Student Portal v3.0</strong></div>
                        <button onclick="document.getElementById('student-guide-modal-overlay').remove()" style="padding: 0.5rem 1.25rem; background: linear-gradient(135deg, #4f46e5, #10b981); color: white; border: none; border-radius: 8px; font-weight: 700; cursor: pointer;">තේරුණා / Close Guide</button>
                    </div>

                </div>
            </div>
        `;

        modalRoot.insertAdjacentHTML('beforeend', modalHtml);
        this.switchTab('st-courses-section');
    },

    switchTab(tabId) {
        this.currentTab = tabId;
        document.querySelectorAll('.st-ug-panel').forEach(p => p.style.display = 'none');
        const activePanel = document.getElementById(`st-ug-panel-${tabId}`);
        if (activePanel) activePanel.style.display = 'block';

        document.querySelectorAll('.st-ug-tab-btn').forEach(btn => {
            const isMe = btn.getAttribute('data-tab') === tabId;
            btn.style.background = isMe ? 'linear-gradient(135deg, #4f46e5, #10b981)' : 'rgba(255,255,255,0.06)';
            btn.style.color = isMe ? '#ffffff' : 'var(--text-muted, #94a3b8)';
            btn.style.boxShadow = isMe ? '0 4px 12px rgba(79,70,229,0.35)' : 'none';
        });
    },

    filterContent(term) {
        term = term.toLowerCase().trim();
        const activePanel = document.getElementById(`st-ug-panel-${this.currentTab}`);
        if (!activePanel) return;

        const elements = activePanel.querySelectorAll('h3, h4, li, p');
        elements.forEach(el => {
            if (!term) {
                el.style.opacity = '1';
                el.style.background = 'transparent';
            } else if (el.innerText.toLowerCase().includes(term)) {
                el.style.opacity = '1';
                el.style.background = 'rgba(79, 70, 229, 0.2)';
            } else {
                el.style.opacity = '0.4';
                el.style.background = 'transparent';
            }
        });
    }
};
