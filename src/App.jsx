import gsap from "gsap";
import {Certifications, Contact, Finder, Gallery, Image, Resume, Safari, Terminal, Text} from "#windows";
import { Draggable } from "gsap/Draggable";
import {Dock, Home, Navbar, Welcome} from "#components"

gsap.registerPlugin(Draggable);

const App = () => {
    return (
        <main>
            <Navbar />
            <Welcome />
            <Dock />

            <Terminal />
            <Safari />
            <Resume />
            <Certifications />
            <Finder />
            <Gallery />
            <Text />
            <Image />

            <Contact />
            <Home />
        </main>
    )
}
export default App
