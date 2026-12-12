import { useState } from "react";
import { WindowControls } from "#components";
import { certifications } from "#constants/index.js";
import WindowWrapper from "#hoc/WindowWrapper.jsx";

const ALL = { id: "all", provider: "All", dot: "#9ca3af" }

const countOf = (groups) => groups.reduce((total, { items }) => total + items.length, 0)

const Certifications = () => {
    const [active, setActive] = useState(ALL.id)
    const visible = active === ALL.id ? certifications : certifications.filter(({ id }) => id === active)
    const filters = [
        { ...ALL, count: countOf(certifications) },
        ...certifications.map((group) => ({ ...group, count: group.items.length })),
    ]

    return (
        <>
            <div id="window-header">
                <WindowControls target="certifications" />
                <h2>Certifications</h2>
            </div>

            <div className="flex">
                <div className="sidebar">
                    <h3>Providers</h3>
                    <ul>
                        {filters.map(({ id, provider, dot, count }) => (
                            <li key={id}>
                                <button type="button" aria-pressed={active === id} onClick={() => setActive(id)}>
                                    <span className="size-2.5 flex-none rounded-full" style={{ backgroundColor: dot }} />
                                    <span className="flex-1 text-left">{provider}</span>
                                    <span className="text-xs text-gray-400">{count}</span>
                                </button>
                            </li>
                        ))}
                    </ul>
                </div>

                <div className="content">
                    {visible.map(({ id, provider, dot, items }) => (
                        <section key={id}>
                            <h3>
                                <span className="size-2 rounded-full" style={{ backgroundColor: dot }} />
                                {provider}
                            </h3>
                            <ul>
                                {items.map(({ name, level, issued, expires, image, link }) => (
                                    <li key={link}>
                                        <a href={link} target="_blank" rel="noopener noreferrer" title={`Verify ${name} on Credly`}>
                                            <img src={image} alt="" />
                                            <div>
                                                <h4>{name}</h4>
                                                <p>{level}</p>
                                                <p>{issued} – {expires}</p>
                                            </div>
                                        </a>
                                    </li>
                                ))}
                            </ul>
                        </section>
                    ))}
                </div>
            </div>
        </>
    )
}

const CertificationsWindow = WindowWrapper(Certifications, "certifications")
export default CertificationsWindow
