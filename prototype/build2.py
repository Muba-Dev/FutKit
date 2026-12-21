html = r"""
        <!-- ==================== CBT SIMULATOR ==================== -->
        <section class="screen" id="screen-cbt">
          <div class="section-head">
            <div>
              <div class="section-label"><span class="dot"></span> FUTMINNA CBT Simulator</div>
              <h2>Practice like the real exam</h2>
              <p>Timed, distraction-free practice with instant feedback and topic analytics.</p>
            </div>
            <button class="btn btn-outline" onclick="openCbtSetup()">New session</button>
          </div>

          <!-- Setup summary / launch -->
          <div class="card cbt-launch" id="cbtLaunch" style="margin-bottom:20px;">
            <div>
              <div class="section-label" style="margin-bottom:10px;"><span class="dot"></span> Ready when you are</div>
              <h3 id="cbtCourseTitle">MTH101 — Elementary Mathematics I</h3>
              <p>Choose your mode, number of questions, and start. Your results and weak topics will be saved to this device.</p>
              <div class="cbt-stats">
                <div class="cbt-stat"><div class="v">120</div><div class="k">Question bank</div></div>
                <div class="cbt-stat"><div class="v">20</div><div class="k">Per session</div></div>
                <div class="cbt-stat"><div class="v">84%</div><div class="k">Your best</div></div>
              </div>
              <div style="display:flex; gap:12px; flex-wrap:wrap;">
                <button class="btn btn-primary" onclick="openCbtSetup()">Set up & start</button>
                <button class="btn btn-outline" onclick="showCbtResultsDemo()">View sample results</button>
              </div>
            </div>
            <div class="cbt-visual">
              <div class="mock-q">Sample: Solve for x if 2x + 4 = 10.</div>
              <div class="mock-opt">A. 2</div>
              <div class="mock-opt correct">B. 3 ✓</div>
              <div class="mock-opt">C. 4</div>
              <div class="mock-opt">D. 5</div>
            </div>
          </div>

          <!-- ACTIVE TEST -->
          <div id="cbtActive" style="display:none;">
            <div class="cbt-active">
              <div class="card cbt-qcard">
                <div class="cbt-qtop">
                  <div class="cbt-qmeta">
                    <span class="q-badge" id="qCounter">Q 1/20</span>
                    <span class="timer" id="timerDisplay"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 3"/></svg><span id="timerText">20:00</span></span>
                    <span class="badge badge-gray" id="modeBadge">Practice mode</span>
                  </div>
                  <button class="flag-btn" id="flagBtn" onclick="toggleFlag()">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" y1="22" x2="4" y2="15"/></svg>
                    <span id="flagLabel">Flag</span>
                  </button>
                </div>
                <div class="q-text" id="qText">Loading question...</div>
                <div class="options" id="optionsWrap"></div>
                <div id="instantFeedback" style="display:none; margin-bottom:20px; padding:14px 16px; border-radius:12px; font-size:14px; line-height:1.7;"></div>
                <div class="q-nav-btns">
                  <div class="left">
                    <button class="btn btn-outline" onclick="prevQuestion()">Previous</button>
                    <button class="btn btn-primary" onclick="nextQuestion()">Next</button>
                  </div>
                  <button class="btn btn-amber" onclick="submitCbt()">Submit test</button>
                </div>
              </div>

              <div class="card cbt-side">
                <h4>Question navigator</h4>
                <p>Jump to any question. Flag ones to revisit.</p>
                <div class="q-grid" id="qGrid"></div>
                <div class="legend">
                  <span><span class="leg-dot current"></span>Current</span>
                  <span><span class="leg-dot answered"></span>Answered</span>
                  <span><span class="leg-dot flagged"></span>Flagged</span>
                  <span><span class="leg-dot"></span>Unanswered</span>
                </div>
                <div style="padding:14px; background:var(--bg-subtle); border-radius:12px; border:1px solid var(--border);">
                  <div style="font-size:12px; color:var(--text-soft); margin-bottom:6px; font-weight:600;">Progress</div>
                  <div style="font-size:20px; font-weight:800; font-family:var(--mono);" id="progressText">0/20</div>
                  <div style="font-size:12px; color:var(--text-muted); margin-top:2px;">answered</div>
                </div>
              </div>
            </div>
          </div>

          <!-- RESULTS -->
          <div id="cbtResults" style="display:none;">
            <div class="results-wrap">
              <div class="card score-card">
                <div class="section-label" style="justify-content:center; margin-bottom:14px;"><span class="dot"></span> Your result</div>
                <div class="score-ring" style="--score:72;">
                  <div class="score-ring-inner">
                    <div class="pct">72%</div>
                    <div class="pct-label">Score</div>
                  </div>
                </div>
                <div class="grade-badge">Grade: B • Good work</div>
                <div class="score-stats">
                  <div class="score-stat"><div class="v" style="color:var(--emerald);">29</div><div class="k">Correct</div></div>
                  <div class="score-stat"><div class="v" style="color:var(--red);">8</div><div class="k">Wrong</div></div>
                  <div class="score-stat"><div class="v" style="color:var(--text-muted);">3</div><div class="k">Skipped</div></div>
                </div>
                <button class="btn btn-primary" onclick="retakeWrong()">Retake failed questions</button>
                <button class="btn btn-outline" onclick="resetCbt()">Back to setup</button>
              </div>
              <div class="card review-card">
                <h3>Topic breakdown</h3>
                <p>See where you're strong and what needs another look.</p>
                <div class="topic-bars">
                  <div class="topic-bar"><div class="topic-bar-head"><span>Algebra & Equations</span><span>90%</span></div><div class="topic-track"><div class="topic-fill good" style="width:90%"></div></div></div>
                  <div class="topic-bar"><div class="topic-bar-head"><span>Trigonometry</span><span>70%</span></div><div class="topic-track"><div class="topic-fill good" style="width:70%"></div></div></div>
                  <div class="topic-bar"><div class="topic-bar-head"><span>Indices & Logarithms</span><span>55%</span></div><div class="topic-track"><div class="topic-fill mid" style="width:55%"></div></div></div>
                  <div class="topic-bar"><div class="topic-bar-head"><span>Calculus basics</span><span>40%</span></div><div class="topic-track"><div class="topic-fill low" style="width:40%"></div></div></div>
                </div>
                <h3 style="margin-top:8px;">Review wrong answers</h3>
                <p>Learn the concept, not just the answer.</p>
                <div class="review-list">
                  <div class="review-item">
                    <div class="rq">Q7. Simplify: log₂(8) + log₂(4)</div>
                    <div class="ans wrong">Your answer: A. 4</div>
                    <div class="ans right">Correct answer: C. 5</div>
                    <div class="exp"><strong style="color:var(--text);">Explanation:</strong> log₂(8)=3 and log₂(4)=2, so the sum is 5. Alternatively, log₂(8×4)=log₂(32)=5.</div>
                  </div>
                  <div class="review-item">
                    <div class="rq">Q12. If sin θ = 1/2, find θ (0° &lt; θ &lt; 90°)</div>
                    <div class="ans wrong">Your answer: D. 60°</div>
                    <div class="ans right">Correct answer: A. 30°</div>
                    <div class="exp"><strong style="color:var(--text);">Explanation:</strong> sin(30°)=1/2. sin(60°)=√3/2, which is a common mix-up.</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
"""
open('prototype/index.html','a',encoding='utf-8').write(html)
print('ok')
