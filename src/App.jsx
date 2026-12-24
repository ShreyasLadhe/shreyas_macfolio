import gsap from "gsap";
import {Certifications, Contact, Experience, Finder, Gallery, Image, Resume, Safari, Terminal, Text} from "#windows";
import { Draggable } from "gsap/Draggable";
import {Dock, Home, Navbar, SnapPreviewOverlay, Welcome} from "#components"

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
            <Experience />
            <Finder />
            <Gallery />
            <Text />
            <Image />

            <Contact />
            <Home />
            <SnapPreviewOverlay />
        </main>
    )
}
export default App
