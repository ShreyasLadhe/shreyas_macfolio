import { useState } from "react";
import { WindowControls } from "#components";
import { blogPosts, publications } from "#constants/index.js";
import WindowWrapper from "#hoc/WindowWrapper.jsx";
import { ArrowUpRight, ChevronLeft, ChevronRight, Copy, PanelLeft, Plus, Search, Share, ShieldHalf } from "lucide-react";

const TABS = [
    { id: "searce", title: "Searce Publications", url: "medium.com/searce" },
    { id: "personal", title: "Personal Blog", url: "architectdiaries.hashnode.dev" },
];

const Publications = () => (
    <div className="series">
        <p className="series-meta">{publications.publisher} · {publications.posts.length}-part series</p>
        <h3>{publications.series}</h3>
        <ol>
            {publications.posts.map(({ part, title, date, readTime, image, link }) => (
                <li key={part}>
                    <a href={link} target="_blank" rel="noopener noreferrer" className="group publication-card">
                        <img src={image} alt="" loading="lazy" className="publication-thumb" />
                        <div className="publication-body">
                            <p className="publication-meta">Part {part} · {date} · {readTime}</p>
                            <h4>{title}</h4>
                        </div>
                        <ArrowUpRight className="publication-arrow" />
                    </a>
                </li>
            ))}
        </ol>
    </div>
)

const PersonalBlog = ({ activeSubtab, onSelectSubtab }) => {
    const activeSeries = blogPosts.find(({ id }) => id === activeSubtab) ?? blogPosts[0];
    const isSinglePost = activeSeries.posts.length === 1;

    return (
        <div className="architect-diaries">
            <div className="subtabs-deck" role="tablist" aria-label="Architect Diaries series">
                {blogPosts.map(({ id, title, image, accent, posts }) => {
                    const isSelected = id === activeSeries.id;
                    const countLabel = `${posts.length} ${posts.length === 1 ? "article" : "articles"}`;

                    return (
                        <button
                            key={id}
                            type="button"
                            role="tab"
                            aria-selected={isSelected}
                            onClick={() => onSelectSubtab(id)}
                            className="subtab-card group"
                            style={{
                                "--series-accent": accent,
                                borderColor: isSelected ? accent : undefined,
                                boxShadow: isSelected ? `0 8px 24px -10px ${accent}90` : undefined,
                            }}
                        >
                            <img src={image} alt="" className="subtab-bg" />
                            <div className="subtab-scrim" />
                            <div className="subtab-content">
                                <span className="subtab-title">
                                    <span
                                        className="subtab-dot"
                                        style={{
                                            backgroundColor: accent,
                                            boxShadow: isSelected ? `0 0 10px ${accent}` : undefined,
                                        }}
                                    />
                                    {title}
                                </span>
                                <span className="subtab-count">{countLabel}</span>
                            </div>
                            <span
                                className="subtab-indicator"
                                style={{ backgroundColor: accent }}
                                aria-hidden="true"
                            />
                        </button>
                    );
                })}
            </div>

            <div
                key={activeSeries.id}
                role="tabpanel"
                className="series-showcase"
                style={{ "--series-accent": activeSeries.accent }}
            >
                <div className="series-hero">
                    <div className="series-hero-media">
                        <img src={activeSeries.image} alt={`${activeSeries.title} — Architect Diaries`} />
                    </div>
                    <div className="series-hero-body">
                        <div className="series-hero-top">
                            <span className="series-badge">
                                <span
                                    className="size-1.5 rounded-full"
                                    style={{ backgroundColor: activeSeries.accent }}
                                />
                                Architect Diaries
                            </span>
                            <span className="series-pill">
                                {activeSeries.posts.length} {activeSeries.posts.length === 1 ? "post" : "posts"}
                            </span>
                        </div>
                        <p className="series-description">{activeSeries.description}</p>
                        <a
                            href={activeSeries.seriesLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="series-cta"
                            style={{ color: activeSeries.accent }}
                        >
                            <span>Explore {activeSeries.title} on Hashnode</span>
                            <ArrowUpRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
                        </a>
                    </div>
                </div>

                <div className="series-articles">
                    <div className="series-articles-header">
                        <h3>{activeSeries.title} Articles</h3>
                        <span>{activeSeries.posts.length} published</span>
                    </div>
                    <ol className={isSinglePost ? "single" : ""}>
                        {activeSeries.posts.map(({ id, title, brief, date, readTime, image, link }) => (
                            <li key={id}>
                                <a href={link} target="_blank" rel="noopener noreferrer" className="group">
                                    <img src={image} alt={title} loading="lazy" />
                                    <div className="article-info">
                                        <p className="article-meta">
                                            <span
                                                className="size-1.5 rounded-full inline-block"
                                                style={{ backgroundColor: activeSeries.accent }}
                                            />
                                            <span>{date}{readTime ? ` · ${readTime}` : ""}</span>
                                        </p>
                                        <h4>{title}</h4>
                                        {isSinglePost && brief && (
                                            <p className="article-brief">{brief}</p>
                                        )}
                                    </div>
                                    <ArrowUpRight className="article-arrow" />
                                </a>
                            </li>
                        ))}
                    </ol>
                </div>
            </div>
        </div>
    );
};

const Safari = () => {
    const [activeTab, setActiveTab] = useState(TABS[0].id);
    const [activeSubtab, setActiveSubtab] = useState(blogPosts[0].id);

    const activeSubtabObj = blogPosts.find(({ id }) => id === activeSubtab) ?? blogPosts[0];
    const url =
        activeTab === "personal"
            ? activeSubtabObj.url
            : TABS.find(({ id }) => id === activeTab).url;

    const cycleSubtab = (direction) => {
        if (activeTab !== "personal") return;
        const currentIndex = blogPosts.findIndex(({ id }) => id === activeSubtab);
        const nextIndex = (currentIndex + direction + blogPosts.length) % blogPosts.length;
        setActiveSubtab(blogPosts[nextIndex].id);
    };

    return (
        <>
            <div id="window-header" className="gap-3">
                <WindowControls target="safari" />
                <PanelLeft className="ml-4 flex-none icon safari-secondary-chrome" />
                <div className="flex flex-none items-center gap-1">
                    <ChevronLeft
                        className={`icon ${activeTab === "personal" ? "cursor-pointer" : ""}`}
                        onClick={() => cycleSubtab(-1)}
                    />
                    <ChevronRight
                        className={`icon ${activeTab === "personal" ? "cursor-pointer" : ""}`}
                        onClick={() => cycleSubtab(1)}
                    />
                </div>
                <div className="flex-1 min-w-0 flex-center gap-2.5">
                    <ShieldHalf className="flex-none icon safari-secondary-chrome" />
                    <div className="search">
                        <Search className="flex-none icon" />
                        <input type="text" aria-label="Address" value={url} readOnly className="flex-1 min-w-0" />
                    </div>
                    <div className="flex flex-none items-center gap-2.5 safari-secondary-chrome">
                        <Share className="icon"/>
                        <Plus className="icon"/>
                        <Copy className="icon"/>
                    </div>
                </div>
            </div>
            <div className="tabs" role="tablist">
                {TABS.map(({ id, title }) => (
                    <button key={id} type="button" role="tab" aria-selected={id === activeTab} onClick={() => setActiveTab(id)}>
                        {title}
                    </button>
                ))}
            </div>
            <div className="blog">
                <h2>Agentic Field Notes</h2>
                {activeTab === "searce" ? (
                    <Publications />
                ) : (
                    <PersonalBlog activeSubtab={activeSubtab} onSelectSubtab={setActiveSubtab} />
                )}
            </div>
        </>
    )
}

const SafariWindow = WindowWrapper(Safari, "safari");
export default SafariWindow
