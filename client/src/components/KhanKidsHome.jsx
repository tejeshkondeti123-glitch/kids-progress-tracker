// client/src/components/KhanKidsHome.jsx
import React, { useState } from 'react';
import { KodiBear, OlloDingo, ReyaRedPanda, PeckBird, SandyDingo, CharacterAvatar } from './Characters';
import { sounds } from '../services/soundEffects';
import { COURSE_LEVELS } from '../services/curriculumCourse';

export default function KhanKidsHome({
  activeChild,
  availableChildren = [],
  onSelectChild,
  onOpenParentDashboard,
  onLaunchGame, // 'counting' | 'shapes' | 'story' | 'alphabet' | 'addition' | 'subtraction' | 'multiplication' | 'division'
  starCount = 18,
  onOpenStickerBook,
  onOpenRewards,
  courseProgress,
  onOpenCourseMap,
}) {
  const [isChildMenuOpen, setIsChildMenuOpen] = useState(false);
  const [isLibraryOpen, setIsLibraryOpen] = useState(false);
  const [mascotQuote, setMascotQuote] = useState('Welcome to Khan Academy Kids! Tap anywhere to learn & play!');
  const [isMuted, setIsMuted] = useState(sounds.isMuted);

  const completedSet = new Set(courseProgress?.completedLevelIds || []);
  const allUnlocked = !!courseProgress?.allUnlocked;

  const currentLevel =
    COURSE_LEVELS.find((lvl) => !completedSet.has(lvl.id)) ||
    COURSE_LEVELS[COURSE_LEVELS.length - 1];
  const isFinished = completedSet.size >= COURSE_LEVELS.length;

  const getLevelStatus = (gameType) => {
    const lvl = COURSE_LEVELS.find((l) => l.gameType === gameType);
    if (!lvl) return 'available';
    if (completedSet.has(lvl.id)) return 'completed';
    if (lvl.id === currentLevel.id) return 'current';
    if (!allUnlocked) return 'locked';
    return 'available';
  };

  const handleLaunchWithLockCheck = (gameType, explicitLevel) => {
    const lvl = explicitLevel || COURSE_LEVELS.find((l) => l.gameType === gameType && !completedSet.has(l.id)) || COURSE_LEVELS.find((l) => l.gameType === gameType);
    const status = !lvl ? 'available' : completedSet.has(lvl.id) ? 'completed' : lvl.id === currentLevel.id ? 'current' : allUnlocked ? 'available' : 'locked';

    if (status === 'locked' && !allUnlocked) {
      sounds.playGentleTryAgain();
      sounds.speak(
        `Please complete Level ${currentLevel.levelNum} (${currentLevel.title}) first to unlock this activity!`
      );
      if (onOpenCourseMap) onOpenCourseMap();
      return;
    }

    sounds.playPop(520);
    onLaunchGame(gameType, lvl);
  };

  const handleMascotTap = (name, quote) => {
    sounds.playPop(520);
    setMascotQuote(`"${quote}" — ${name}`);
    sounds.speak(quote);
  };

  const handleToggleSound = () => {
    const muted = sounds.toggleMute();
    setIsMuted(muted);
    if (!muted) {
      sounds.playPop(440);
    }
  };

  return (
    <div className="khan-kids-app-container">
      {/* KHAN KIDS TOP NAVIGATION BAR */}
      <header className="khan-kids-topbar">
        {/* Left: Child Profile Selector */}
        <div className="topbar-left">
          <div className="child-profile-pill" onClick={() => setIsChildMenuOpen(!isChildMenuOpen)}>
            <div className="child-avatar-frame">
              <CharacterAvatar avatar={activeChild?.avatar} size={32} />
            </div>
            <div className="child-name-meta">
              <span className="child-name-label">{activeChild?.name || 'Sarah'}</span>
              <span className="child-age-label">Age {activeChild?.age || 7} ▾</span>
            </div>
          </div>

          {/* Child Switcher Dropdown */}
          {isChildMenuOpen && (
            <div className="child-switch-dropdown">
              <div className="dropdown-title">Choose Learner</div>
              {availableChildren.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  className={`child-switch-option ${c.id === activeChild?.id ? 'active' : ''}`}
                  onClick={() => {
                    sounds.playPop(480);
                    onSelectChild(c);
                    setIsChildMenuOpen(false);
                  }}
                >
                  <CharacterAvatar avatar={c.avatar} size={32} />
                  <div className="switch-name-group">
                    <span className="switch-name">{c.name}</span>
                    <span className="switch-age">Age {c.age}</span>
                  </div>
                  {c.id === activeChild?.id && <span className="active-checkmark">✓</span>}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right: Star Counter, Audio Toggle & For Parents Button */}
        <div className="topbar-right">
          <button
            type="button"
            className="star-counter-pill"
            onClick={onOpenStickerBook}
            aria-label="View Star Rewards and Sticker Book"
            title="Stars and Stickers"
          >
            <span className="star-icon" aria-hidden="true">⭐</span>
            <span className="star-count-num">{starCount}</span>
          </button>

          <button
            type="button"
            className={`btn-sound-toggle ${isMuted ? 'muted' : ''}`}
            onClick={handleToggleSound}
            aria-label={isMuted ? 'Unmute audio' : 'Mute audio'}
            title={isMuted ? 'Audio Muted' : 'Audio On'}
          >
            {isMuted ? '🔇' : '🔊'}
          </button>

          <button
            type="button"
            className="btn-for-parents"
            onClick={onOpenParentDashboard}
            aria-label="Parent Dashboard Access"
            title="Parent Companion"
          >
            <span className="parent-btn-icon" aria-hidden="true">🔒</span>
            <span className="parent-btn-text">Parents</span>
          </button>
        </div>
      </header>

      {/* MASCOT SPEECH BUBBLE NOTIFICATION */}
      <div className="mascot-speech-bubble" role="status">
        <span className="bubble-icon">💬</span>
        <span className="bubble-text">{mascotQuote}</span>
      </div>

      {/* STEP-BY-STEP COURSE PROGRESS BANNER */}
      <div className="home-course-path-banner" onClick={onOpenCourseMap} role="button" tabIndex={0}>
        <div className="path-banner-left">
          <span className="path-badge-icon">🗺️</span>
          <div className="path-banner-info">
            <span className="path-title">
              {isFinished
                ? '🎓 Course Completed! Tap to view your Official Graduation Diploma'
                : `Next Mission: Level ${currentLevel.levelNum} • ${currentLevel.title}`}
            </span>
            <span className="path-subtext">
              {isFinished
                ? `You finished all ${COURSE_LEVELS.length} learning activities!`
                : `${completedSet.size} of ${COURSE_LEVELS.length} activities finished • Learn through play`}
            </span>
          </div>
        </div>
        <div className="path-banner-right">
          <div className="path-mini-progress">
            <div className="mini-track">
              <div
                className="mini-fill"
                style={{
                  width: `${Math.round((completedSet.size / COURSE_LEVELS.length) * 100)}%`,
                }}
              ></div>
            </div>
            <span className="mini-percent">
              {Math.round((completedSet.size / COURSE_LEVELS.length) * 100)}%
            </span>
          </div>
          <span className="btn-view-map-pill">View Course Map ➔</span>
        </div>
      </div>

      {/* MAIN PLAYGROUND / SCENIC TREEHOUSE LANDSCAPE */}
      <main className="khan-kids-landscape">
        {/* Animated Sky Elements */}
        <div className="sky-sun" aria-hidden="true">☀️</div>
        <div className="sky-rainbow" aria-hidden="true">🌈</div>
        <div className="sky-cloud sky-cloud-1" aria-hidden="true">☁️</div>
        <div className="sky-cloud sky-cloud-2" aria-hidden="true">☁️</div>
        <div className="sky-cloud sky-cloud-3" aria-hidden="true">☁️</div>

        {/* Big Central Play Adventure Button with Kodi */}
        <div className="central-play-pod">
          <div
            className="kodi-host-wrapper"
            onClick={() =>
              handleMascotTap(
                'Kodi',
                isFinished
                  ? 'Congratulations! You graduated the whole course!'
                  : `Are you ready for Level ${currentLevel.levelNum}: ${currentLevel.title}?`
              )
            }
          >
            <KodiBear size={140} mood="happy" className="hover-bounce" />
          </div>

          <button
            type="button"
            className="big-play-btn"
            onClick={() => handleLaunchWithLockCheck(currentLevel.gameType, currentLevel)}
            aria-label={`Start Level ${currentLevel.levelNum}: ${currentLevel.title}`}
          >
            <span className="play-triangle" aria-hidden="true">▶</span>
            <span className="play-btn-text">PLAY!</span>
            <span className="play-subtext">
              Level {currentLevel.levelNum}: {currentLevel.skill}
            </span>
          </button>
        </div>

        {/* LEARNING STATIONS ISLANDS */}
        <div className="learning-islands-grid">
          {/* Kindergarten mathematics practice */}
          <div className="island-card math-island">
            <div className="island-header">
              <span className="island-badge">🔢 Math Camp</span>
              <span className="island-stars">⭐⭐⭐⭐</span>
            </div>
            <div className="island-content">
              <div className="island-character-icon">
                <OlloDingo size={80} onClick={() => handleMascotTap('Ollo', 'Let us count, find shapes, and explore little groups together!')} />
              </div>
              <div className="island-actions math-grid-actions">
                <button
                  type="button"
                  className={`station-btn math-mod-btn addition-color ${
                    getLevelStatus('addition') === 'locked' ? 'is-locked' : ''
                  }`}
                  onClick={() => handleLaunchWithLockCheck('addition')}
                >
                  <span>🍎 Add small groups</span>
                  <span className="station-btn-arrow">
                    {getLevelStatus('addition') === 'completed'
                      ? '✓'
                      : getLevelStatus('addition') === 'current'
                      ? '▶'
                      : getLevelStatus('addition') === 'locked'
                      ? '🔒'
                      : '➔'}
                  </span>
                </button>
                <button
                  type="button"
                  className={`station-btn math-mod-btn subtraction-color ${
                    getLevelStatus('subtraction') === 'locked' ? 'is-locked' : ''
                  }`}
                  onClick={() => handleLaunchWithLockCheck('subtraction')}
                >
                  <span>⭐ Subtraction (L5)</span>
                  <span className="station-btn-arrow">
                    {getLevelStatus('subtraction') === 'completed'
                      ? '✓'
                      : getLevelStatus('subtraction') === 'current'
                      ? '▶'
                      : getLevelStatus('subtraction') === 'locked'
                      ? '🔒'
                      : '➔'}
                  </span>
                </button>
                <button
                  type="button"
                  className={`station-btn math-mod-btn multiplication-color ${
                    getLevelStatus('multiplication') === 'locked' ? 'is-locked' : ''
                  }`}
                  onClick={() => handleLaunchWithLockCheck('multiplication')}
                >
                  <span>🐸 Multiply (L7)</span>
                  <span className="station-btn-arrow">
                    {getLevelStatus('multiplication') === 'completed'
                      ? '✓'
                      : getLevelStatus('multiplication') === 'current'
                      ? '▶'
                      : getLevelStatus('multiplication') === 'locked'
                      ? '🔒'
                      : '➔'}
                  </span>
                </button>
                <button
                  type="button"
                  className={`station-btn math-mod-btn division-color ${
                    getLevelStatus('division') === 'locked' ? 'is-locked' : ''
                  }`}
                  onClick={() => handleLaunchWithLockCheck('division')}
                >
                  <span>🧁 Division (L8)</span>
                  <span className="station-btn-arrow">
                    {getLevelStatus('division') === 'completed'
                      ? '✓'
                      : getLevelStatus('division') === 'current'
                      ? '▶'
                      : getLevelStatus('division') === 'locked'
                      ? '🔒'
                      : '➔'}
                  </span>
                </button>
                <button
                  type="button"
                  className={`station-btn count-btn mini ${
                    getLevelStatus('counting') === 'locked' ? 'is-locked' : ''
                  }`}
                  onClick={() => handleLaunchWithLockCheck('counting')}
                >
                  <span>Counting 1-10 (L1) {getLevelStatus('counting') === 'completed' && '✓'}</span>
                </button>
                <button
                  type="button"
                  className={`station-btn shape-btn mini ${
                    getLevelStatus('shapes') === 'locked' ? 'is-locked' : ''
                  }`}
                  onClick={() => handleLaunchWithLockCheck('shapes')}
                >
                  <span>Shape Safari (L2) {getLevelStatus('shapes') === 'completed' && '✓'}</span>
                </button>
              </div>
            </div>
          </div>

          {/* Station 2: Reading Cove */}
          <div className="island-card reading-island">
            <div className="island-header">
              <span className="island-badge">📖 Reading Cove</span>
              <span className="island-stars">⭐⭐⭐</span>
            </div>
            <div className="island-content">
              <div className="island-character-icon">
                <ReyaRedPanda size={80} onClick={() => handleMascotTap('Reya', 'Come read a magical storybook with me!')} />
              </div>
              <div className="island-actions">
                <button
                  type="button"
                  className={`station-btn story-btn ${
                    getLevelStatus('story') === 'locked' ? 'is-locked' : ''
                  }`}
                  onClick={() => handleLaunchWithLockCheck('story')}
                >
                  <span>Story Time</span>
                  <span className="station-btn-arrow">
                    {getLevelStatus('story') === 'completed'
                      ? '✓'
                      : getLevelStatus('story') === 'current'
                      ? '▶'
                      : getLevelStatus('story') === 'locked'
                      ? '🔒'
                      : '➔'}
                  </span>
                </button>
                <button
                  type="button"
                  className={`station-btn abc-btn ${
                    getLevelStatus('alphabet') === 'locked' ? 'is-locked' : ''
                  }`}
                  onClick={() => handleLaunchWithLockCheck('alphabet')}
                >
                  <span>English Letter Sounds</span>
                  <span className="station-btn-arrow">
                    {getLevelStatus('alphabet') === 'completed'
                      ? '✓'
                      : getLevelStatus('alphabet') === 'current'
                      ? '▶'
                      : getLevelStatus('alphabet') === 'locked'
                      ? '🔒'
                      : '➔'}
                  </span>
                </button>
              </div>
            </div>
          </div>

          {/* Station 3: Library & Creative Stickers */}
          <div className="island-card create-island">
            <div className="island-header">
              <span className="island-badge">🎨 Creative & Rewards</span>
              <span className="island-stars">⭐⭐⭐</span>
            </div>
            <div className="island-content">
              <div className="island-character-icon">
                <PeckBird size={74} onClick={() => handleMascotTap('Peck', 'Look at all the awesome rewards and trophies you unlocked!')} />
              </div>
              <div className="island-actions">
                <button
                  type="button"
                  className="station-btn trophy-club-btn"
                  onClick={onOpenRewards}
                >
                  <span>🏆 Rewards Clubhouse</span>
                  <span className="station-btn-arrow">➔</span>
                </button>
                <button
                  type="button"
                  className="station-btn sticker-btn"
                  onClick={onOpenStickerBook}
                >
                  <span>Sticker Book</span>
                  <span className="station-btn-arrow">➔</span>
                </button>
                <button
                  type="button"
                  className="station-btn library-btn"
                  onClick={() => setIsLibraryOpen(true)}
                >
                  <span>Explore Library 📚</span>
                  <span className="station-btn-arrow">➔</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* FULL LIBRARY MODAL */}
      {isLibraryOpen && (
        <div className="game-overlay" role="dialog" aria-modal="true">
          <div className="game-modal-card library-modal">
            <div className="game-header">
              <div className="game-header-info">
                <span className="game-badge">📚 Khan Academy Kids • Full Library</span>
              </div>
              <button
                type="button"
                className="game-close-btn"
                onClick={() => setIsLibraryOpen(false)}
                aria-label="Close Library"
              >
                ✕
              </button>
            </div>

            <div className="library-body">
              <h2 className="library-headline">Explore by Learning Area</h2>
              <div className="library-cards-grid">
                <div
                  className="library-book-card"
                  onClick={() => {
                    setIsLibraryOpen(false);
                    onLaunchGame('counting');
                  }}
                >
                  <span className="lib-emoji">🔢</span>
                  <h3>Numbers & Counting</h3>
                  <p>Count objects 1-10 with musical feedback</p>
                  <button type="button" className="lib-launch-btn">Play Now</button>
                </div>

                <div
                  className="library-book-card"
                  onClick={() => {
                    setIsLibraryOpen(false);
                    onLaunchGame('shapes');
                  }}
                >
                  <span className="lib-emoji">📐</span>
                  <h3>Geometry & Shapes</h3>
                  <p>Spot circles, squares, and triangles in real items</p>
                  <button type="button" className="lib-launch-btn">Play Now</button>
                </div>

                <div
                  className="library-book-card"
                  onClick={() => {
                    setIsLibraryOpen(false);
                    onLaunchGame('story');
                  }}
                >
                  <span className="lib-emoji">📖</span>
                  <h3>Interactive Books</h3>
                  <p>Listen and answer comprehension questions</p>
                  <button type="button" className="lib-launch-btn">Play Now</button>
                </div>

                <div
                  className="library-book-card"
                  onClick={() => {
                    setIsLibraryOpen(false);
                    onLaunchGame('alphabet');
                  }}
                >
                  <span className="lib-emoji">🔤</span>
                  <h3>Phonics & ABCs</h3>
                  <p>Match letters to sounds with Peck</p>
                  <button type="button" className="lib-launch-btn">Play Now</button>
                </div>

                <div
                  className="library-book-card"
                  onClick={() => {
                    setIsLibraryOpen(false);
                    onOpenStickerBook();
                  }}
                >
                  <span className="lib-emoji">🎨</span>
                  <h3>Creative Canvas</h3>
                  <p>Create stories with character stickers</p>
                  <button type="button" className="lib-launch-btn">Open Canvas</button>
                </div>

                <div
                  className="library-book-card parent-card-highlight"
                  onClick={() => {
                    setIsLibraryOpen(false);
                    onOpenParentDashboard();
                  }}
                >
                  <span className="lib-emoji">👨‍👩‍👧‍👦</span>
                  <h3>Parent Companion</h3>
                  <p>View daily summaries, mastery & home activities</p>
                  <button type="button" className="lib-launch-btn parent-style">Open Companion</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
