import { useEffect, useRef, useState } from 'react';
import { Document, Page, pdfjs } from 'react-pdf';
import { Download } from "lucide-react";
import { WindowControls } from "#components";
import 'react-pdf/dist/Page/TextLayer.css';
import 'react-pdf/dist/Page/AnnotationLayer.css';
import WindowWrapper from "#hoc/WindowWrapper.jsx";

pdfjs.GlobalWorkerOptions.workerSrc = new URL(
    'pdfjs-dist/build/pdf.worker.min.mjs',
    import.meta.url,
).toString();

const Resume = () => {
    const viewerRef = useRef(null);
    const [pageWidth, setPageWidth] = useState(560);

    useEffect(() => {
        const viewer = viewerRef.current;
        if (!viewer) return;

        let rafId = null;
        const updateWidth = () => {
            rafId = null;
            const rect = viewer.getBoundingClientRect();
            if (rect.width <= 0) return;
            const horizontalPadding = Math.min(40, Math.max(16, rect.width * 0.05));
            const nextWidth = Math.max(260, Math.floor(rect.width - horizontalPadding * 2));
            setPageWidth((prev) => (Math.abs(prev - nextWidth) >= 2 ? nextWidth : prev));
        };

        const observer = new ResizeObserver(() => {
            if (!rafId) {
                rafId = requestAnimationFrame(updateWidth);
            }
        });

        observer.observe(viewer);
        updateWidth();

        return () => {
            observer.disconnect();
            if (rafId) cancelAnimationFrame(rafId);
        };
    }, []);

    return (
        <>
            <div id="window-header" className="gap-3">
                <WindowControls target="resume" />
                <h2 className="truncate">ShreyasLadhe_Resume.pdf</h2>
                <a href="files/resume.pdf" download className="cursor-pointer flex-none" title="Download Resume">
                    <Download className="icon" />
                </a>
            </div>
            <div ref={viewerRef} className="resume-viewer">
                <Document file="files/resume.pdf">
                    <Page pageNumber={1} width={pageWidth} renderTextLayer renderAnnotationLayer />
                </Document>
            </div>
        </>
    );
};

const ResumeWindow = WindowWrapper(Resume, "resume");
export default ResumeWindow;
