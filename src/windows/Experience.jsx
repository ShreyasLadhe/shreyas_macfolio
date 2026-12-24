import { useState } from "react";
import {
    ArrowUpRight,
    Calendar,
    ChevronLeft,
    ChevronRight,
    Clock,
    GraduationCap,
    History,
    LayoutList,
    Layers,
    TrendingUp,
} from "lucide-react";
import { WindowControls } from "#components";
import { education, experiences, locations } from "#constants/index.js";
import WindowWrapper from "#hoc/WindowWrapper.jsx";
import useLocationStore from "#store/location.js";
import useWindowStore from "#store/window.js";

const VIEWS = [
    { id: "snapshots", label: "Snapshots", icon: Layers },
    { id: "timeline", label: "Timeline", icon: LayoutList },
];

const Experience = () => {
    const [activeIndex, setActiveIndex] = useState(0);
    const [viewMode, setViewMode] = useState("snapshots");

    const { openWindow } = useWindowStore();
    const { setActiveLocation } = useLocationStore();

    const activeRole = experiences[activeIndex] ?? experiences[0];
    const hasNewer = activeIndex > 0;
    const hasOlder = activeIndex < experiences.length - 1;

    const stepSnapshot = (delta) => {
        const nextIndex = activeIndex + delta;
        if (nextIndex < 0 || nextIndex >= experiences.length) return;
        setActiveIndex(nextIndex);
        if (viewMode !== "snapshots") setViewMode("snapshots");
    };

    const handleDeepLink = (target) => {
        if (target === "finder-chipscout") {
            const chipscout = locations.work?.children?.find(
                ({ name }) => name === "ChipScout",
            );
            if (chipscout) setActiveLocation(chipscout);
            openWindow("finder");
            return;
        }
        openWindow(target);
    };

    const inspectFromTimeline = (index) => {
        setActiveIndex(index);
        setViewMode("snapshots");
    };

    return (
        <>
            <div id="window-header">
                <div className="flex items-center gap-4">
                    <WindowControls target="experience" />
                    <div className="scrubber" role="group" aria-label="Step through career snapshots">
                        <button
                            type="button"
                            className="scrubber-btn"
                            onClick={() => stepSnapshot(-1)}
                            disabled={!hasNewer}
                            title="Newer snapshot"
                            aria-label="Newer snapshot"
                        >
                            <ChevronLeft className="size-4" />
                        </button>
                        <button
                            type="button"
                            className="scrubber-btn"
                            onClick={() => stepSnapshot(1)}
                            disabled={!hasOlder}
                            title="Older snapshot"
                            aria-label="Older snapshot"
                        >
                            <ChevronRight className="size-4" />
                        </button>
                    </div>
                </div>

                <div className="header-title">
                    <History className="size-3.5 text-teal-600" />
                    <h2>Experience</h2>
                    <span className="header-subtitle">Time Machine</span>
                </div>

                <div className="view-switcher" role="tablist" aria-label="Experience view mode">
                    {VIEWS.map(({ id, label, icon: Icon }) => (
                        <button
                            key={id}
                            type="button"
                            role="tab"
                            aria-selected={viewMode === id}
                            onClick={() => setViewMode(id)}
                        >
                            <Icon className="size-3" />
                            <span>{label}</span>
                        </button>
                    ))}
                </div>
            </div>

            {viewMode === "snapshots" ? (
                <div className="snapshots-layout">
                    <aside className="sidebar" aria-label="Career snapshots">
                        <div>
                            <div className="sidebar-heading">
                                <h3>Career Snapshots</h3>
                                <span>{experiences.length} roles</span>
                            </div>

                            <ul className="snapshot-list">
                                {experiences.map((item, idx) => {
                                    const isSelected = idx === activeIndex;
                                    const nextItem = experiences[idx + 1];
                                    const connectsToNext =
                                        nextItem && nextItem.companyGroup === item.companyGroup;

                                    return (
                                        <li key={item.id} className="relative">
                                            {connectsToNext && (
                                                <span
                                                    className="progression-line"
                                                    aria-hidden="true"
                                                />
                                            )}
                                            <button
                                                type="button"
                                                aria-pressed={isSelected}
                                                onClick={() => setActiveIndex(idx)}
                                            >
                                                <span className="dot-wrap" aria-hidden="true">
                                                    {item.current && (
                                                        <span className="dot-ping" />
                                                    )}
                                                    <span
                                                        className="dot"
                                                        style={{ backgroundColor: item.accent }}
                                                    />
                                                </span>
                                                <span className="snapshot-text">
                                                    <span className="snapshot-role">
                                                        {item.role}
                                                    </span>
                                                    <span className="snapshot-meta">
                                                        {item.company} · {item.shortPeriod}
                                                    </span>
                                                </span>
                                            </button>
                                        </li>
                                    );
                                })}
                            </ul>
                        </div>

                        <div className="education-card">
                            <div className="education-heading">
                                <GraduationCap className="size-3.5 text-indigo-500" />
                                <span>Education</span>
                            </div>
                            <p className="education-school">{education.institution}</p>
                            <p className="education-degree">{education.degree}</p>
                            <p className="education-period">{education.period}</p>
                        </div>
                    </aside>

                    <div key={activeRole.id} className="inspector">
                        <div className="inspector-top">
                            <div className="company-row">
                                <span
                                    className="size-2.5 rounded-full flex-none"
                                    style={{ backgroundColor: activeRole.accent }}
                                />
                                <span className="company-name">{activeRole.company}</span>
                                <span className="employment-badge">
                                    {activeRole.employmentType}
                                </span>
                            </div>
                            <span className="snapshot-counter">
                                Snapshot {activeIndex + 1} / {experiences.length}
                            </span>
                        </div>

                        <div className="role-header">
                            <h3>{activeRole.role}</h3>
                            <p className="role-subtitle">{activeRole.subtitle}</p>
                            <div className="role-meta-row">
                                <span className="meta-pill">
                                    <Calendar className="size-3" />
                                    {activeRole.period}
                                </span>
                                <span className="meta-pill">
                                    <Clock className="size-3" />
                                    {activeRole.duration}
                                </span>
                                {activeRole.progressionNote && (
                                    <span className="progression-pill">
                                        <TrendingUp className="size-3" />
                                        {activeRole.progressionNote}
                                    </span>
                                )}
                            </div>
                        </div>

                        <p className="role-summary">{activeRole.summary}</p>

                        <div className="metrics-grid">
                            {activeRole.metrics.map(({ value, label }) => (
                                <div key={label} className="metric-card">
                                    <p
                                        className="metric-value"
                                        style={{ color: activeRole.accent }}
                                    >
                                        {value}
                                    </p>
                                    <p className="metric-label">{label}</p>
                                </div>
                            ))}
                        </div>

                        <section className="detail-section">
                            <h4>Key Contributions</h4>
                            <ul className="highlights-list">
                                {activeRole.highlights.map((point) => (
                                    <li key={point}>
                                        <span
                                            className="bullet-dot"
                                            style={{ backgroundColor: activeRole.accent }}
                                            aria-hidden="true"
                                        />
                                        <span>{point}</span>
                                    </li>
                                ))}
                            </ul>
                        </section>

                        <section className="detail-section">
                            <h4>Stack &amp; Domains</h4>
                            <ul className="skills-list">
                                {activeRole.skills.map((skill) => (
                                    <li key={skill}>{skill}</li>
                                ))}
                            </ul>
                        </section>

                        {activeRole.links?.length > 0 && (
                            <section className="detail-section">
                                <h4>Explore in MacFolio</h4>
                                <div className="crosslinks">
                                    {activeRole.links.map(({ label, target }) => (
                                        <button
                                            key={target}
                                            type="button"
                                            className="crosslink-btn group"
                                            onClick={() => handleDeepLink(target)}
                                        >
                                            <span>{label}</span>
                                            <ArrowUpRight className="size-3.5 text-gray-400 group-hover:text-teal-600 transition-colors" />
                                        </button>
                                    ))}
                                </div>
                            </section>
                        )}
                    </div>
                </div>
            ) : (
                <div className="timeline-view">
                    <div className="timeline-banner">
                        <div>
                            <h3>Career Timeline</h3>
                            <p>Jan 2025 – Present · 4 Roles across 3 Companies</p>
                        </div>
                        <span className="timeline-hint">
                            Select any snapshot to inspect details
                        </span>
                    </div>

                    <ol className="timeline-track">
                        {experiences.map((item, idx) => (
                            <li key={item.id} className="timeline-entry">
                                <span
                                    className="timeline-node"
                                    style={{
                                        backgroundColor: item.accent,
                                        boxShadow: item.current
                                            ? `0 0 0 4px ${item.accent}25`
                                            : undefined,
                                    }}
                                    aria-hidden="true"
                                />
                                <button
                                    type="button"
                                    className="timeline-card group"
                                    onClick={() => inspectFromTimeline(idx)}
                                >
                                    <div className="timeline-card-top">
                                        <div>
                                            <div className="flex items-center gap-2">
                                                <h4>{item.role}</h4>
                                                {item.current && (
                                                    <span className="current-tag">Current</span>
                                                )}
                                            </div>
                                            <p className="timeline-company">
                                                {item.company} · {item.employmentType}
                                            </p>
                                        </div>
                                        <div className="timeline-dates">
                                            <span>{item.period}</span>
                                            <span className="inspect-cta">
                                                Inspect
                                                <ArrowUpRight className="size-3" />
                                            </span>
                                        </div>
                                    </div>

                                    <p className="timeline-summary">{item.summary}</p>

                                    <div className="timeline-chips">
                                        {item.metrics.map(({ value, label }) => (
                                            <span key={label} className="timeline-metric-chip">
                                                <strong style={{ color: item.accent }}>
                                                    {value}
                                                </strong>{" "}
                                                {label}
                                            </span>
                                        ))}
                                    </div>
                                </button>
                            </li>
                        ))}

                        <li className="timeline-entry education-entry">
                            <span
                                className="timeline-node"
                                style={{ backgroundColor: education.accent }}
                                aria-hidden="true"
                            />
                            <div className="timeline-education-card">
                                <div className="flex items-center gap-2">
                                    <GraduationCap className="size-4 text-indigo-500 flex-none" />
                                    <h4>{education.institution}</h4>
                                    <span className="timeline-edu-badge">Education</span>
                                </div>
                                <div className="timeline-edu-row">
                                    <p>{education.degree}</p>
                                    <span>{education.period}</span>
                                </div>
                            </div>
                        </li>
                    </ol>
                </div>
            )}
        </>
    );
};

const ExperienceWindow = WindowWrapper(Experience, "experience");
export default ExperienceWindow;
