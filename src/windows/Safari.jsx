import {useState} from "react";
import { WindowControls } from "#components";
import {blogPosts, publications} from "#constants/index.js";
import WindowWrapper from "#hoc/WindowWrapper.jsx";
import {ChevronLeft, ChevronRight, Copy, MoveRight, PanelLeft, Plus, Search, Share, ShieldHalf} from "lucide-react";

const TABS = [
    { id: "searce", title: "Searce Publications", url: "medium.com/searce" },
    { id: "personal", title: "Personal Blog", url: "shreyasshack.hashnode.dev" },
];

const Publications = () => (
    <div className="series">
        <p className="series-meta">{publications.publisher} · {publications.posts.length}-part series</p>
        <h3>{publications.series}</h3>
        <ol>
            {publications.posts.map(({ part, title, date, readTime, image, link }) => (
                <li key={part}>
                    <a href={link} target="_blank" rel="noopener noreferrer">
                        <img src={image} alt="" loading="lazy" />
                        <div>
                            <p>Part {part} · {date} · {readTime}</p>
                            <h4>{title}</h4>
                        </div>
                    </a>
                </li>
            ))}
        </ol>
    </div>
)

const PersonalBlog = () => (
    <div className="space-y-8">
        {blogPosts.map(({ id, image, title, date, link }) => (
            <div key={id} className="blog-post">
                <div className="col-span-2"><img src={image} alt={title} /></div>
                <div className="content">
                    <p>{date}</p>
                    <h3>{title}</h3>
                    <a href={link} target="_blank" rel="noopener noreferrer">Checkout the full post <MoveRight className="icon-hover" /></a>
                </div>
            </div>
        ))}
    </div>
)

const Safari = () => {
    const [activeTab, setActiveTab] = useState(TABS[0].id);
    const { url } = TABS.find(({ id }) => id === activeTab);

    return (
        <>
            <div id="window-header">
                <WindowControls target="safari" />
                <PanelLeft className="ml-10 icon" />
                <div className="flex items-center gap-1 ml-5">
                    <ChevronLeft className="icon" />
                    <ChevronRight className="icon" />
                </div>
                <div className="flex-1 flex-center gap-3">
                    <ShieldHalf className="icon" />
                    <div className="search">
                        <Search className="icon" />
                        <input type="text" aria-label="Address" value={url} readOnly className="flex-1" />
                    </div>
                    <div className="flex items-center gap-5">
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
                {activeTab === "searce" ? <Publications /> : <PersonalBlog />}
            </div>
        </>
    )
}

const SafariWindow = WindowWrapper(Safari, "safari");
export default SafariWindow
