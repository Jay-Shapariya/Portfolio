import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { motion } from "framer-motion";
import { springConfigs } from "../utils/motionVariants";
import useAnalytics from "../hooks/useAnalytics";

const project = {
    title: "EatBinary Signage",
    description:
        "EatBinary Signage turns an Android TV into a restaurant display for menus, promotions, and announcements. Pair screens instantly using a QR code, then schedule image, video, and text-slide playlists by time of day. Content is stored on the TV for offline playback, while automatic startup, recovery, and syncing keep displays running with minimal staff attention. Supports portrait or landscape installation and is part of the EatBinary restaurant platform.",
    image: "/image/EatBinary Signage.png",
    techStack: ["Flutter", "TV", "Riverpod"],
    glowColor: "rgba(249, 115, 22, 0.3)",
};

const EatBinarySignageProject = () => {
    const [mountNode, setMountNode] = useState(null);

    useEffect(() => {
        const projectsGrid = document.querySelector("#project .grid");
        if (!projectsGrid) return undefined;

        const node = document.createElement("div");
        node.className = "contents";
        // Prepend after sibling project components have mounted, so this card stays first.
        const frame = requestAnimationFrame(() => {
            projectsGrid.insertBefore(node, projectsGrid.firstChild);
            setMountNode(node);
        });

        return () => {
            cancelAnimationFrame(frame);
            node.remove();
        };
    }, []);

    if (!mountNode) return null;

    return createPortal(<ProjectCard project={project} />, mountNode, project.title);
};

const ProjectCard = ({ project }) => {
    const { trackEvent } = useAnalytics();

    return (
        <motion.div
            className="group relative rounded-3xl overflow-hidden"
            initial={{ opacity: 0, y: 40, scale: 0.95 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: true, margin: "-50px" }}
            transition={springConfigs.gentle}
        >
            <div className="absolute inset-0 glass-dark" />
            <motion.div
                className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                style={{ background: `radial-gradient(circle at 50% 50%, ${project.glowColor}, transparent 70%)` }}
            />
            <div className="relative z-10 p-6 flex flex-col h-full">
                <motion.div
                    className="relative w-full h-96 mb-4 rounded-2xl overflow-hidden border border-white/40"
                    whileHover={{ scale: 1.05 }}
                    transition={{ type: "spring", stiffness: 300, damping: 25 }}
                >
                    <img src={project.image} alt={project.title} className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                </motion.div>

                <h3 className="text-text-primary text-xl font-bold mb-2 line-clamp-1">{project.title}</h3>
                <p className="text-text-secondary text-sm leading-relaxed mb-4 flex-grow">{project.description}</p>

                <div className="flex flex-wrap gap-2 mb-4">
                    {project.techStack.map((tech) => (
                        <span
                            key={tech}
                            className="px-3 py-1.5 bg-white/30 backdrop-blur-sm rounded-lg text-xs font-semibold text-text-primary border border-white/40 hover:bg-white/50 transition-colors"
                        >
                            {tech}
                        </span>
                    ))}
                </div>

                <div className="flex gap-2">
                    <a
                        href="https://eatbinary.com/"
                        target="_blank"
                        rel="noreferrer"
                        onClick={() => trackEvent("project_link_click", {
                            project: project.title,
                            link_label: "EatBinary",
                            url: "https://eatbinary.com/",
                        })}
                        className="flex-1 relative overflow-hidden px-3 py-2.5 rounded-xl text-sm font-bold transition-all border backdrop-blur-sm text-text-primary text-center"
                        style={{
                            background: "linear-gradient(135deg, rgba(59, 130, 246, 0.15), rgba(37, 99, 235, 0.1))",
                            borderColor: "rgba(59, 130, 246, 0.3)",
                        }}
                        whileHover={{ scale: 1.05, boxShadow: "0 8px 24px rgba(59, 130, 246, 0.3)" }}
                        whileTap={{ scale: 0.95 }}
                        transition={springConfigs.bouncy}
                    >
                        EatBinary Platform
                    </a>
                </div>
            </div>
        </motion.div>
    );
};

export default EatBinarySignageProject;
