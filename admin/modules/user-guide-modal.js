/**
 * Apex ICT Academy — Interactive Admin & Co-Admin User Guide Modal (Sinhala & English)
 */
window.UserGuideModal = {
    currentTab: 'coadmin-section',

    show() {
        const modalRoot = document.getElementById('admin-modal-root') || document.body;
        
        const modalHtml = `
            <div id="user-guide-modal-overlay" style="position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(15, 23, 42, 0.85); backdrop-filter: blur(8px); z-index: 99999; display: flex; align-items: center; justify-content: center; padding: 1.5rem; box-sizing: border-box; animation: fadeIn 0.25s ease;">
                <div style="background: var(--bg-surface, #1e293b); border: 1px solid var(--border-color, rgba(255,255,255,0.1)); border-radius: 20px; width: 100%; max-width: 900px; height: 85vh; display: flex; flex-direction: column; overflow: hidden; box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5); color: var(--text-primary, #f8fafc);">
                    
                    <!-- MODAL HEADER -->
                    <div style="padding: 1.5rem 2rem; background: linear-gradient(135deg, rgba(99,102,241,0.15), rgba(168,85,247,0.15)); border-bottom: 1px solid var(--border-color, rgba(255,255,255,0.1)); display: flex; justify-content: space-between; align-items: center;">
                        <div style="display: flex; align-items: center; gap: 1rem;">
                            <div style="width: 46px; height: 46px; border-radius: 12px; background: linear-gradient(135deg, #6366f1, #8b5cf6); display: flex; align-items: center; justify-content: center; font-size: 1.4rem; color: white; box-shadow: 0 4px 14px rgba(99,102,241,0.4);">
                                📖
                            </div>
                            <div>
                                <h2 style="margin: 0; font-size: 1.4rem; font-weight: 800; background: linear-gradient(135deg, #ffffff, #cbd5e1); -webkit-background-clip: text; -webkit-text-fill-color: transparent;">Apex ICT — පරිශීලක අත්පොත (User Guide)</h2>
                                <p style="margin: 0.2rem 0 0 0; font-size: 0.85rem; color: var(--text-muted, #94a3b8);">Admin සහ Co-Admins සඳහා සමස්ත පද්ධති මෙහෙයුම් සහ භාවිත උපදෙස්</p>
                            </div>
                        </div>
                        <button onclick="document.getElementById('user-guide-modal-overlay').remove()" style="background: rgba(255,255,255,0.1); border: 1px solid rgba(255,255,255,0.15); color: white; width: 36px; height: 36px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 1.2rem; cursor: pointer; transition: all 0.2s;" onhover="this.style.background='rgba(255,255,255,0.2)'">&times;</button>
                    </div>

                    <!-- SEARCH & SUBNAV BAR -->
                    <div style="padding: 1rem 2rem; background: var(--bg-surface-elevated, #0f172a); border-bottom: 1px solid var(--border-color, rgba(255,255,255,0.1)); display: flex; justify-content: space-between; align-items: center; gap: 1rem; flex-wrap: wrap;">
                        <div style="display: flex; gap: 0.4rem; flex-wrap: wrap;">
                            <button class="ug-tab-btn" data-tab="coadmin-section" onclick="window.UserGuideModal.switchTab('coadmin-section')" style="padding: 0.5rem 1rem; border-radius: 8px; border: none; font-weight: 700; font-size: 0.825rem; cursor: pointer; transition: all 0.2s;">🛡️ Co-Admin Registration</button>
                            <button class="ug-tab-btn" data-tab="courses-section" onclick="window.UserGuideModal.switchTab('courses-section')" style="padding: 0.5rem 1rem; border-radius: 8px; border: none; font-weight: 700; font-size: 0.825rem; cursor: pointer; transition: all 0.2s;">🎓 Courses & Zoom</button>
                            <button class="ug-tab-btn" data-tab="finance-section" onclick="window.UserGuideModal.switchTab('finance-section')" style="padding: 0.5rem 1rem; border-radius: 8px; border: none; font-weight: 700; font-size: 0.825rem; cursor: pointer; transition: all 0.2s;">💳 Slip Clearance</button>
                            <button class="ug-tab-btn" data-tab="content-section" onclick="window.UserGuideModal.switchTab('content-section')" style="padding: 0.5rem 1rem; border-radius: 8px; border: none; font-weight: 700; font-size: 0.825rem; cursor: pointer; transition: all 0.2s;">📚 Recordings & PDF</button>
                            <button class="ug-tab-btn" data-tab="student-section" onclick="window.UserGuideModal.switchTab('student-section')" style="padding: 0.5rem 1rem; border-radius: 8px; border: none; font-weight: 700; font-size: 0.825rem; cursor: pointer; transition: all 0.2s;">👨‍🎓 Student Guide</button>
                        </div>
                        <input type="text" id="ug-search-input" placeholder="🔍 Search user guide..." onkeyup="window.UserGuideModal.filterContent(this.value)" style="background: rgba(255,255,255,0.06); border: 1px solid var(--border-color, rgba(255,255,255,0.15)); color: white; border-radius: 8px; padding: 0.5rem 0.9rem; font-size: 0.85rem; width: 200px;">
                    </div>

                    <!-- MODAL BODY / CONTENT PANELS -->
                    <div style="padding: 2rem; overflow-y: auto; flex: 1; font-size: 0.95rem; line-height: 1.7;" id="ug-body-content">
                        
                        <!-- TAB 1: CO-ADMIN REGISTRATION & LIMITED ACCESS -->
                        <div class="ug-panel" id="ug-panel-coadmin-section">
                            <div style="background: linear-gradient(135deg, rgba(245,158,11,0.1), rgba(236,72,153,0.1)); border: 1px solid rgba(245,158,11,0.3); border-radius: 12px; padding: 1.25rem; margin-bottom: 1.5rem;">
                                <h3 style="margin: 0 0 0.5rem 0; color: #f59e0b; font-weight: 700; font-size: 1.15rem;">
                                    🛡️ 1. Co-Admin (සහකාර පරිපාලක) සකස් කිරීම සහ සීමිත ප්‍රවේශ ලබා දීම
                                </h3>
                                <p style="margin: 0; color: var(--text-secondary, #cbd5e1);">
                                    Main Admin හට පමණක් Co-Admin වරුන් පද්ධතියට ලියාපදිංචි කිරීමේ සහ ඔවුන්ගේ Permission වෙනස් කිරීමේ බලතල පවතී. Co-Admin වරුන්ට හිමිවන්නේ Main Admin විසින් නියම කරනු ලබන සීමිත ප්‍රවේශයන් (Limited Access Permissions) පමණි.
                                </p>
                            </div>

                            <h4 style="color: #818cf8; font-weight: 700; margin-top: 1.5rem; font-size: 1rem;">A. Main Admin මගින් Co-Admin කෙනෙකු ලියාපදිංචි කරන ආකාරය (Gmail Registration):</h4>
                            <ol style="padding-left: 1.25rem; margin: 0.5rem 0 1.5rem 0;">
                                <li>Main Admin ගිණුමෙන් Login වී <strong>User Management (User Mgmt)</strong> ටැබ් එකට යන්න.</li>
                                <li>ඉහළ sub-navigation බාර් එකෙන් <strong>🛡️ Co-Admins</strong> ටැබ් එක තෝරන්න.</li>
                                <li>දකුණු පස ඇති <strong><i class="fab fa-google"></i> + Register Co-Admin (Gmail)</strong> බොත්තම ක්ලික් කරන්න.</li>
                                <li>මතු වන Modal පැනලයේ:
                                    <ul style="margin-top: 0.3rem;">
                                        <li><strong>Co-Admin Name:</strong> පරිපාලකගේ නම ඇතුළත් කරන්න (උදා: Ruwan Silva).</li>
                                        <li><strong>Gmail Address:</strong> පරිපාලකගේ Gmail ලිපිනය ඇතුළත් කරන්න (උදා: ruwan.apex@gmail.com).</li>
                                        <li><strong>Initial Password:</strong> ඔහුට පද්ධතියට පිවිසීමට මුරපදයක් (Password) ලබා දෙන්න.</li>
                                        <li><strong>Module Permissions Checkboxes:</strong> ඔහුට ප්‍රවේශය දිය යුතු Modules පමණක් Tick කරන්න (උදා: Courses, Live Classes, Slip Clearance, Media Library, Broadcasts).</li>
                                    </ul>
                                </li>
                                <li><strong>🛡️ Register Co-Admin</strong> ක්ලික් කර සුරකින්න.</li>
                            </ol>

                            <h4 style="color: #818cf8; font-weight: 700; margin-top: 1.5rem; font-size: 1rem;">B. Co-Admin පද්ධතියට Login වන ආකාරය:</h4>
                            <ul style="padding-left: 1.25rem; margin: 0.5rem 0 1.5rem 0;">
                                <li>Co-Admin හට Admin ලියාපදිංචි කළ <strong>Gmail Address</strong> එක සහ <strong>Password</strong> එක භාවිතා කර ප්‍රධාන Login පැනලයෙන් Login විය හැක.</li>
                                <li>Login වූ පසු පද්ධතිය මගින් ඔවුන්ව ස්වයංක්‍රීයව Admin Console වෙත යොමු කරන අතර, Header එකෙහි <strong>🛡️ Co-Admin (Limited Access)</strong> ලෙස දිස්වේ.</li>
                                <li>Sidebar menu එකෙහි දිස්වන්නේ Main Admin විසින් ඔවුන්ට <strong>Permission ලබා දී ඇති Modules පමණි</strong>.</li>
                            </ul>

                            <h4 style="color: #818cf8; font-weight: 700; margin-top: 1.5rem; font-size: 1rem;">C. Co-Admin Permissions වෙනස් කිරීම සහ Disabled කිරීම:</h4>
                            <ul style="padding-left: 1.25rem; margin: 0.5rem 0 1.5rem 0;">
                                <li><strong>Permissions සංස්කරණයට:</strong> 🛡️ Co-Admins වගුවේ අදාළ Co-Admin ඉදිරියෙන් ඇති <strong>⚙️ Edit</strong> ක්ලික් කර Module Checkboxes වෙනස් කර <strong>Save</strong> කරන්න.</li>
                                <li><strong>ගිණුම තාවකාලිකව අක්‍රීය කිරීමට (Disable):</strong> <strong>🚫 Disable</strong> බොත්තම ක්ලික් කරන්න. (එවිට එම Co-Admin හට Login විය නොහැක).</li>
                                <li><strong>ගිණුම ඉවත් කිරීමට:</strong> <strong>🗑️ Delete</strong> බොත්තම ක්ලික් කරන්න.</li>
                            </ul>
                        </div>

                        <!-- TAB 2: COURSES & ZOOM STREAMING -->
                        <div class="ug-panel" id="ug-panel-courses-section" style="display:none;">
                            <h3 style="color: #38bdf8; font-weight: 700; font-size: 1.15rem; margin-top: 0;">🎓 2. පාඨමාලා (Courses) සහ Live Session පාලනය</h3>
                            
                            <h4 style="color: #818cf8; font-weight: 700; margin-top: 1.2rem; font-size: 1rem;">A. අලුත් පාඨමාලාවක් එකතු කිරීම (Add New Course):</h4>
                            <ol style="padding-left: 1.25rem; margin: 0.5rem 0 1.5rem 0;">
                                <li><strong>Courses</strong> ටැබ් එකට යන්න.</li>
                                <li><strong>+ Add New Course</strong> බොත්තම ක්ලික් කරන්න.</li>
                                <li>Course Title, Monthly Fee (LKR), Class Schedule (දිනය සහ වේලාව), සහ Description ලබා දී Save කරන්න.</li>
                            </ol>

                            <h4 style="color: #818cf8; font-weight: 700; margin-top: 1.2rem; font-size: 1rem;">B. Zoom Link එකතු කිරීම සහ Live Class ආරම්භ කිරීම (Go Live):</h4>
                            <ol style="padding-left: 1.25rem; margin: 0.5rem 0 1.5rem 0;">
                                <li><strong>Live Classes</strong> ටැබ් එකට යන්න.</li>
                                <li>අදාළ පන්තිය තෝරා එහි <strong>Zoom Meeting Link</strong> එක ඇතුළත් කර <strong>Save Link</strong> ක්ලික් කරන්න.</li>
                                <li>පන්තිය පැවැත්වෙන වේලාවට <strong>🔴 Go Live</strong> බොත්තම ක්ලික් කරන්න.</li>
                                <li>එවිට සිසුන්ගේ Dashboard එකෙහි <em>"Dynamic Stream Terminal Is Active!"</em> යනුවෙන් සජීවී බැනරය පහල වී <strong>Connect Terminal Now</strong> බොත්තම සක්‍රීය වේ.</li>
                                <li>පන්තිය අවසන් වූ පසු <strong>⏹️ Stop Session</strong> ක්ලික් කරන්න.</li>
                            </ol>
                        </div>

                        <!-- TAB 3: SLIP CLEARANCE & FINANCE -->
                        <div class="ug-panel" id="ug-panel-finance-section" style="display:none;">
                            <h3 style="color: #34d399; font-weight: 700; font-size: 1.15rem; margin-top: 0;">💳 3. ගෙවීම් රිසිට්පත් අනුමත කිරීම (Bank Slip Clearance)</h3>
                            
                            <ol style="padding-left: 1.25rem; margin: 0.5rem 0 1.5rem 0;">
                                <li><strong>Finance / Slip Clearance</strong> ටැබ් එකට යන්න.</li>
                                <li>සිසුන් විසින් Upload කරන ලද රිසිට්පත් <strong>Pending Slips</strong> ලැයිස්තුවේ දිස්වේ.</li>
                                <li><strong>👁️ View Slip</strong> ක්ලික් කර රිසිට්පතේ ඡායාරූපය, ගෙවූ මුදල සහ මාසය පරීක්ෂා කරන්න.</li>
                                <li>ගෙවීම නිවැරදි නම් <strong>✅ Approve Slip</strong> ක්ලික් කරන්න. (එවිට එම ශිෂ්‍යයාට අදාළ මාසයේ පාඨමාලා වීඩියෝ සහ Tutes ඉබේම Unlock වේ).</li>
                                <li>ගෙවීම අසම්පූර්ණ හෝ වැරදි නම් <strong>❌ Reject Slip</strong> ක්ලික් කරන්න.</li>
                            </ol>

                            <div style="background: rgba(59,130,246,0.1); border-left: 4px solid #3b82f6; padding: 0.9rem; border-radius: 6px; margin-top: 1rem;">
                                💡 <strong>Manual Course Access (අතින් ප්‍රවේශය ලබා දීම):</strong> ශිෂ්‍යයෙකු අතින් මුදල් (Cash) ගෙවූ විට, <strong>User Mgmt -> Candidate Records</strong> වෙත ගොස් අදාළ ශිෂ්‍යයාගේ <strong>Manage Access</strong> ක්ලික් කර පාඨමාලා Tick කර Save කරන්න.
                            </div>
                        </div>

                        <!-- TAB 4: RECORDINGS, PDF & NOTICES -->
                        <div class="ug-panel" id="ug-panel-content-section" style="display:none;">
                            <h3 style="color: #c084fc; font-weight: 700; font-size: 1.15rem; margin-top: 0;">📚 4. දේශන වීඩියෝ, PDF නිබන්ධන සහ Announcements</h3>
                            
                            <h4 style="color: #818cf8; font-weight: 700; margin-top: 1.2rem; font-size: 1rem;">A. Recordings & Tutes Upload කිරීම:</h4>
                            <ol style="padding-left: 1.25rem; margin: 0.5rem 0 1.5rem 0;">
                                <li><strong>Media Library</strong> ටැබ් එකට යන්න.</li>
                                <li><strong>Publish Video Lecture:</strong> Target Course එක, Video Title එක, Vimeo/YouTube URL එක, සහ Duration ඇතුළත් කර Publish කරන්න.</li>
                                <li><strong>Publish PDF Handout:</strong> Tute Title, Category (Tutes / Past Papers / Model Papers) තෝරා Google Drive Link එක ඇතුළත් කර Publish කරන්න.</li>
                            </ol>

                            <h4 style="color: #818cf8; font-weight: 700; margin-top: 1.2rem; font-size: 1rem;">B. නිවේදන යැවීම (System Broadcasts):</h4>
                            <ol style="padding-left: 1.25rem; margin: 0.5rem 0 1.5rem 0;">
                                <li><strong>Communication</strong> ටැබ් එකට යන්න.</li>
                                <li>Notice Title එක සහ Message Body එක සටහන් කර <strong>📢 Broadcast Notice</strong> ක්ලික් කරන්න.</li>
                                <li>මෙම නිවේදනය සියලුම සිසුන්ගේ Dashboard එකෙහි උඩින්ම සජීවීව දිස්වනු ඇත.</li>
                            </ol>
                        </div>

                        <!-- TAB 5: STUDENT DASHBOARD GUIDE -->
                        <div class="ug-panel" id="ug-panel-student-section" style="display:none;">
                            <h3 style="color: #f472b6; font-weight: 700; font-size: 1.15rem; margin-top: 0;">👨‍🎓 5. ශිෂ්‍ය උපකරණ පුවරුව (Student Portal Guide)</h3>
                            
                            <ul style="padding-left: 1.25rem; margin: 0.5rem 0 1.5rem 0;">
                                <li><strong>ලියාපදිංචිය සහ Login:</strong> සිසුන්ට තම නම, දුරකථන අංකය, Email සහ Password ඇතුළත් කර ගිණුමක් සාදාගත හැක.</li>
                                <li><strong>ගෙවීම් රිසිට්පත යැවීම:</strong> Student Portal -> <strong>Payment & Slips</strong> වෙත ගොස් අදාළ පාඨමාලාව, මාසය තෝරා රිසිට්පත Upload කළ හැක.</li>
                                <li><strong>Smart Study Notes:</strong> වීඩියෝ බලන අතරතුර සටහන් තබාගත හැක. එම සටහන් වල වේලාව (Timestamp) ක්ලික් කළ විට වීඩියෝව එම ස්ථානයට ස්වයංක්‍රීයව ධාවනය වේ.</li>
                                <li><strong>Certificates (እና සහතික පත්‍ර):</strong> ඕනෑම MCQ විභාගයකට 80% ට වඩා ලකුණු ලබාගත් විට Auto-Generated Certificate එකක් PNG ලෙස Download කරගත හැක.</li>
                            </ul>
                        </div>

                    </div>

                    <!-- MODAL FOOTER -->
                    <div style="padding: 1rem 2rem; background: var(--bg-surface-elevated, #0f172a); border-top: 1px solid var(--border-color, rgba(255,255,255,0.1)); display: flex; justify-content: space-between; align-items: center; font-size: 0.85rem; color: var(--text-muted, #94a3b8);">
                        <div>⚡ <strong>Apex ICT Academy Console v3.0</strong> — Role-Based Access Control Supported</div>
                        <button onclick="document.getElementById('user-guide-modal-overlay').remove()" style="padding: 0.5rem 1.25rem; background: linear-gradient(135deg, #6366f1, #8b5cf6); color: white; border: none; border-radius: 8px; font-weight: 700; cursor: pointer;">තේරුණා / Close</button>
                    </div>

                </div>
            </div>
        `;

        modalRoot.insertAdjacentHTML('beforeend', modalHtml);
        this.switchTab('coadmin-section');
    },

    switchTab(tabId) {
        this.currentTab = tabId;
        document.querySelectorAll('.ug-panel').forEach(p => p.style.display = 'none');
        const activePanel = document.getElementById(`ug-panel-${tabId}`);
        if (activePanel) activePanel.style.display = 'block';

        document.querySelectorAll('.ug-tab-btn').forEach(btn => {
            const isMe = btn.getAttribute('data-tab') === tabId;
            btn.style.background = isMe ? 'linear-gradient(135deg, #6366f1, #8b5cf6)' : 'rgba(255,255,255,0.06)';
            btn.style.color = isMe ? '#ffffff' : 'var(--text-muted, #94a3b8)';
            btn.style.boxShadow = isMe ? '0 4px 12px rgba(99,102,241,0.3)' : 'none';
        });
    },

    filterContent(term) {
        term = term.toLowerCase().trim();
        const activePanel = document.getElementById(`ug-panel-${this.currentTab}`);
        if (!activePanel) return;

        const elements = activePanel.querySelectorAll('h3, h4, li, p');
        elements.forEach(el => {
            if (!term) {
                el.style.opacity = '1';
                el.style.background = 'transparent';
            } else if (el.innerText.toLowerCase().includes(term)) {
                el.style.opacity = '1';
                el.style.background = 'rgba(245, 158, 11, 0.15)';
            } else {
                el.style.opacity = '0.4';
                el.style.background = 'transparent';
            }
        });
    }
};
