import {socials} from "#constants/index.js"
import WindowControls from "#components/WindowControls.jsx"
import WindowWrapper from "#hoc/WindowWrapper.jsx";

const EMAIL = "shreyasl.apple@gmail.com"

const TOPICS = [
    { title: "Agentic AI", detail: "Multi-agent workflows with Google ADK and Gemini Enterprise" },
    { title: "Cloud & Security", detail: "Infrastructure and IAM hardening on GCP and AWS" },
    { title: "DevOps", detail: "Terraform, Kubernetes and faster CI/CD pipelines" },
]

const Contact = () => {
    return (
        <>
            <div id="window-header">
                <WindowControls target={"contact"}/>
                <h2>Contact Me</h2>
            </div>
            <div className="contact-body p-5 space-y-5">
                <div className="contact-profile flex items-center gap-4">
                    <img src="/images/shreyas1.jpeg" alt="Shreyas Ladhe" className="w-20 flex-none rounded-full" />
                    <div className="min-w-0">
                        <h3>Shreyas Ladhe</h3>
                        <p className="text-sm">AI Cloud Engineer @ Searce · Mumbai, India</p>
                        <p className="text-xs text-gray-500">Google Cloud Professional Cloud Architect · AWS Solutions Architect Associate</p>
                    </div>
                </div>

                <div className="space-y-2">
                    <h3>Let&apos;s Connect</h3>
                    <p>Got an agent idea? A cloud setup to harden? A pipeline that&apos;s too slow? I&apos;m in!!!</p>
                </div>

                <div className="contact-topics grid grid-cols-3 gap-3">
                    {TOPICS.map(({ title, detail }) => (
                        <div key={title} className="rounded-lg border border-gray-200 bg-gray-50 p-3">
                            <h4 className="text-sm font-semibold">{title}</h4>
                            <p className="mt-1 text-xs text-gray-500">{detail}</p>
                        </div>
                    ))}
                </div>

                <p>Email me at <a href={`mailto:${EMAIL}`} className="text-blue-600 hover:underline">{EMAIL}</a></p>

                <ul>
                    {socials.map(({ id, bg, link, icon, text}) => (
                        <li key={id} style={{ backgroundColor: bg }}>
                            <a href={link} target="_blank" rel="noopener noreferrer" title={text}>
                                <img src={icon} alt={text} className="size-5"/>
                                <p>{text}</p>
                            </a>
                        </li>
                    ))}
                </ul>
            </div>
        </>
    )
}

const ContactWindow = WindowWrapper(Contact, "contact")

export default ContactWindow
