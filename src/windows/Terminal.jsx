import {useRef, useState} from "react";
import gsap from "gsap";
import {useGSAP} from "@gsap/react";
import {Bookmark, CircleCheckBig, Check, Flag} from "lucide-react"
import {WindowControls} from "#components";
import { architect, techStack } from "#constants/index.js";
import WindowWrapper from "#hoc/WindowWrapper.jsx";
import useWindowStore from "#store/window.js";

const TABS = [
    { id: "tech-stack", title: "Tech Stack" },
    { id: "architect", title: "Architect" },
];

const TechStack = () => (
    <div className="techstack">
        <p><span className="font-bold">@shreyas % </span>show tech stack</p>
        <div className="label">
            <p className="w-48">Category</p>
            <p>Technologies</p>
        </div>
        <ul className="content">
            {techStack.map(({ category, items }) => (
                <li key={category} className="flex items-center">
                    <Check className="check" size={20} />
                    <h3>{category}</h3>
                    <ul>
                        {items.map((item, i) => (
                            <li key={item}>{item} {i < items.length - 1 ? "," : ""}</li>
                        ))}
                    </ul>
                </li>
            ))}
        </ul>
        <div className="footnote">
            <p><Check size={20} />5 of 5 stacks loaded successfully (100%)</p>
            <p className="text-black"><Bookmark size={20}/>Legend</p>
            <p className="text-black ml-10"><CircleCheckBig size={20}/>GEP - Gemini Enterprise Platform</p>
            <p className="text-black ml-10"><CircleCheckBig size={20}/>GEAP - Gemini Enterprise Agent Platform</p>
            <p className="text-black"><Flag size={15} fill="black" />Render time: 6ms</p>
        </div>
    </div>
)

const Architect = () => {
    const ref = useRef(null);
    const isOpen = useWindowStore((state) => state.windows.terminal.isOpen);
    const { useCase, stages, output, role } = architect;

    // Print the lines one by one, like a command running
    useGSAP(() => {
        if (!isOpen || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        gsap.fromTo(".line", { opacity: 0, x: -6 }, { opacity: 1, x: 0, duration: 0.25, stagger: 0.12 });
    }, { scope: ref, dependencies: [isOpen], revertOnUpdate: true })

    return (
        <div className="techstack" ref={ref}>
            <p><span className="font-bold">@shreyas % </span>architect --use-case &quot;{useCase}&quot;</p>
            <div className="label">
                <p className="w-48">Stage</p>
                <p>What gets decided</p>
            </div>
            <ul className="content">
                {stages.map(({ stage, items }) => (
                    <li key={stage} className="line flex items-center">
                        <Check className="check" size={20} />
                        <h3>{stage}</h3>
                        <p className="flex-1">{items.join(" · ")}</p>
                    </li>
                ))}
            </ul>
            <div className="footnote">
                <p className="line">
                    <CircleCheckBig size={20}/>
                    <span>Output: {output}</span>
                </p>
                <p className="line text-black">
                    <Flag size={15} fill="black" />
                    <span>{role}</span>
                </p>
            </div>
        </div>
    )
}

const Terminal = () => {
    const [activeTab, setActiveTab] = useState(TABS[0].id);
    const { title } = TABS.find(({ id }) => id === activeTab);

    return <>
        <div id="window-header">
            <WindowControls target="terminal" />
            <h2>{title}</h2>
        </div>

        <div className="tabs" role="tablist">
            {TABS.map(({ id }) => (
                <button key={id} type="button" role="tab" aria-selected={id === activeTab} onClick={() => setActiveTab(id)}>
                    {id}
                </button>
            ))}
        </div>

        {activeTab === "architect" ? <Architect /> : <TechStack />}
    </>
}

const TerminalWindow = WindowWrapper(Terminal, "terminal");

export default TerminalWindow
