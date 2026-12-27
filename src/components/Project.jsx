import React, { useRef } from "react";
import { motion } from "framer-motion";
import { springConfigs } from "../utils/motionVariants";
import useAnalytics from "../hooks/useAnalytics";

const Project = () => {
    const projects = [
        {
            title: "EatBinary Hub",
            description: "EatBinary Hub is a restaurant operations app for businesses using the EatBinary platform. Link a tablet or phone to your restaurant with a QR code, then manage live online orders, kitchen workflows, menu availability, thermal printing, restaurant settings, and sales reports. Real-time alerts, flexible order controls, and a tablet-first interface help owners, managers, and staff keep service running smoothly.",
            image: "/image/EatBinary Hub.png",
            techStack: ["Flutter", "Riverpod", "Printing", "TabLess", "RestAPIs"],
            links: [
                { label: "Play Store", url: "https://play.google.com/store/apps/details?id=com.eatbinary.hub" }
            ],
            glowColor: "rgba(34, 197, 94, 0.3)",
        },
        {
            title: "EatBinary Signage",
            description: "EatBinary Signage turns an Android TV into a restaurant display for menus, promotions, and announcements. Pair screens instantly using a QR code, then schedule image, video, and text-slide playlists by time of day. Content is stored on the TV for offline playback, while automatic startup, recovery, and syncing keep displays running with minimal staff attention. Supports portrait or landscape installation and is part of the EatBinary restaurant platform.",
            image: "/image/EatBinary Signage.png",
            techStack: ["Flutter", "TV", "Riverpod"],
            links: [
                { label: "Play Store", url: "https://play.google.com/store/apps/details?id=com.eatbinary.signage" }
            ],
            glowColor: "rgba(249, 115, 22, 0.3)",
        },
        {
            title: "EatBinary Go",
            description: "EatBinary Go is a restaurant management app that streamlines front-of-house service. Staff can manage tables, customize and search menu items (including voice search), send Kitchen Order Tickets directly to the kitchen, and track running orders, KOT history, bills, payments, and order history. QR-based pairing connects the app to the EatBinary POS over the local network, keeping restaurant data synchronized for faster service and smoother coordination.",
            image: "/image/EatBinary Go.png",
            techStack: ["Flutter", "Riverpod", "Local Network", "POS Integration"],
            links: [
                { label: "Play Store", url: "https://play.google.com/store/apps/details?id=com.eatbinary.go" },
                { label: "App Store", url: "https://apps.apple.com/in/app/eatbinary-go/id6827100554" }
            ],
            glowColor: "rgba(249, 115, 22, 0.3)",
        },
        {
            title: "OpsBinary",
            description: "An all-in-one business management platform designed to streamline operations by bringing sales, customer relationships, inventory, invoicing, procurement, and project management into a centralized workspace. It offers real-time dashboards, lead management, client and vendor tracking, automated invoicing, inventory monitoring, purchase approvals, and project management tools. Additional capabilities include QR code integration, intelligent notifications, and an AI-powered assistant for document summarization and business insights. With role-based access control, activity tracking, and an intuitive interface, the platform helps businesses reduce manual work, improve operational visibility, enhance collaboration, and manage daily workflows more efficiently.",
            image: "/image/OpsBinary.png",
            techStack: ["Flutter", "RazorPay", "AI ChatBot", "Riverpod", "RestAPI"],
            links: [
                { label: "Play Store", url: "https://play.google.com/store/apps/details?id=com.ops.binary" },
                { label: "App Store", url: "https://apps.apple.com/us/app/opsbinary/id6815221724" }
            ],
            glowColor: "rgba(59, 130, 246, 0.3)",
        },
        {
            title: "HRMS",
            description: "A smart, centralized Human Resource Management System that simplifies employee management and everyday HR operations. Employees can access attendance, working hours, leave applications and balances, salary details, and downloadable payslips, while HR teams can manage profiles, announcements, milestones, interview schedules, and notifications. By improving communication and transparency, HRMS streamlines administration and gives teams convenient access to essential workplace information.",
            image: "/image/HRMS.png",
            techStack: ["React Native", "JavaScript", "Android", "iOS"],
            links: [
                { label: "Play Store", url: "https://play.google.com/store/apps/details?id=com.hrmslb" },
                { label: "App Store", url: "https://apps.apple.com/in/app/hrms-lb/id6759902063" }
            ],
            glowColor: "rgba(14, 165, 233, 0.3)",
        },
        {
            title: "Suraksha Setu",
            description: "Suraksha Setu is a community-driven safety application that connects people in emergency situations with nearby individuals willing to help. Users can switch between Victim Mode to request assistance and Savior Mode to help others. With one-tap SOS alerts, nearby volunteer notifications, real-time location sharing, and navigation support, the platform enables faster and more coordinated responses. It also provides private in-app chat, allowing victims and saviors to communicate without sharing personal contact information. By building a connected network of community support, Suraksha Setu makes local assistance more accessible while complementing, not replacing, official emergency services.",
            image: "/image/Suraksha Setu.png",
            techStack: ["Flutter", "Bloc", "RestAPI"],
            links: [
                { label: "Play Store", url: "https://play.google.com/store/apps/details?id=com.suraksha.newsetu" },
                { label: "App Store", url: "https://apps.apple.com/in/app/suraksha-setu/id6757309764" }
            ],
            glowColor: "rgba(239, 68, 68, 0.3)",
        },
        {
            title: "Sampark Setu",
            description: "Sampark Setu is a digital community platform for the Vataliya Prajapati community, managed by Shri Vataliya Prajapati Gyanti Vikas Trust. It brings members and families together through a verified member directory, family profiles, announcements, events, death notices, condolence updates, and committee information. Restricted to approved members, it offers a centralized, user-friendly space to share important updates, stay connected, and strengthen community relationships.",
            image: "/image/Sampark Setu.png",
            techStack: ["React Native", "JavaScript", "Firebase", "Android"],
            links: [
                { label: "Play Store", url: "https://play.google.com/store/apps/details?id=com.vikastrust.samparksetu" }
            ],
            glowColor: "rgba(168, 85, 247, 0.3)",
        },
        {
            title: "360 Smart Business Card",
            description: "360 Smart Business Card is a digital networking app that replaces traditional business cards with a fast, contactless solution using QR codes and NFC technology. It allows users to create and share fully customizable digital profiles—including social links, websites, and portfolios—in under two minutes, without requiring recipients to install the app. Designed for real-world networking scenarios, the app supports seamless sharing, contact management with notes, and scalable features for both individuals and businesses, delivering a modern and efficient professional networking experience.",
            image: "/image/smartcard.png",
            techStack: ["Flutter", "Firebase", "REST APIs", "NFC", "QR Code", "Geolocation APIs"],
            links: [
                { label: "Play Store", url: "https://play.google.com/store/apps/details?id=com.NFC.SmartBusinessCard" },
                { label: "App Store", url: "https://apps.apple.com/us/app/smart-business-card-admin-app/id6761824551" }
            ],
            glowColor: "rgba(59, 130, 246, 0.3)",
        },

        {
            title: "Eat at Home",
            description: "Eat At Home is a versatile mobile application designed to bridge the gap between dining out and ordering in. Catering to all daily meal needs—from breakfast to dinner—the platform distinguishes itself with a hybrid service model that allows users to seamlessly book dine-in experiences or arrange delivery. A standout feature is the \"Enjoy Later\" scheduling option, enabling users to plan meals in advance alongside standard on-demand delivery. The app prioritizes convenience and user experience through secure online payments, real-time tracking, and an intuitive interface that ensures fresh, quality food is just a few taps away.",
            image: "/image/eatathome.png",
            techStack: ["Flutter", "Firebase", "GetX"],
            links: [
                { label: "Play Store", url: "https://play.google.com/store/apps/details?id=com.eatathomeuser&pcampaignid=web_share" },
                { label: "App Store", url: "https://apps.apple.com/in/app/eat-at-home-daily-delights/id6523418467" }
            ],
            glowColor: "rgba(34, 197, 94, 0.3)",
        },

        {
            title: "Hudlr",
            description: "Hudlr is a comprehensive dual-sided marketplace designed to connect fitness enthusiasts with personal trainers globally. Acting as both a booking platform and an e-commerce solution, Hudlr allows individuals to discover niche coaches, book sessions, and join community activities, while empowering trainers to launch their own digital storefronts to sell plans and 1:1 coaching. By integrating social proof through reviews and activity matching, the app creates a trusted ecosystem where athletes can find expert guidance and trainers can scale their businesses beyond the gym.",
            image: "/image/hudlr.png",
            techStack: ["Kotlin", "Android", "Firebase", "RestAPIs", "Send-Bird"],
            links: [{ label: "Play Store", url: "https://play.google.com/store/apps/details?id=com.hudlrio" }],
            glowColor: "rgba(59, 130, 246, 0.3)",
        },
        {
            title: "UnApp",
            description: "Un-app is an intelligent, privacy-first utility designed to reduce digital friction by acting as a subtle background agent. Operating on a \"Help, Hint, Handle\" philosophy, the application learns user behavior to filter noise—such as silently auto-handling unknown calls—and proactively assists with daily logistics. It features agentic capabilities that convert user intent into actions across platforms like YouTube and X, while \"Doer\" agents analyze historical data (like messages and traffic) to offer pragmatic suggestions. Built with a focus on digital sovereignty, Un-app automates routine tasks and manages attention without compromising user privacy.",
            image: "/image/unapp.png",
            techStack: ["Flutter", "Java", "Android", "TelecomManager", "Gemini APIs"],
            links: [{ label: "Play Store", url: "https://play.google.com/apps/testing/ai.unapp.communications" }, { label: "Join Testing Group", url: "https://groups.google.com/g/un-app-testing-group" }],
            glowColor: "rgba(168, 85, 247, 0.3)",
        },
        {
            title: "WeTrain AE",
            description: "WeTrain is a comprehensive fitness ecosystem designed to bridge the gap between health enthusiasts and certified professional trainers. The application moves beyond generic fitness advice by enabling users to book personalized one-on-one sessions and receive accredited, custom-tailored workout plans. Unique to WeTrain is its dual focus: it serves as both a coaching platform where trainers actively monitor client progress and a retail marketplace for fitness equipment, supplements, and activewear. With features like flexible scheduling, secure payment gateways, and data privacy protocols, WeTrain offers a holistic approach to personal wellness and gym management.",
            image: "/image/wetrain.png",
            techStack: ["Flutter", "Firebase", "RestAPIs", "GetX", "Stripe", "Provider"],
            links: [
                { label: "Play Store", url: "https://play.google.com/store/apps/details?id=com.abtach.wetrain" },
                { label: "App Store", url: "https://apps.apple.com/pk/app/wetrain-ae/id6467429964" }
            ],
            glowColor: "rgba(249, 115, 22, 0.3)",
        },
        {
            title: "Eat at Home Host",
            description: "Eat At Home Host is the vendor-side application for the Eat At Home ecosystem, designed to empower home cooks to monetize their culinary skills. This platform serves as a comprehensive management tool where kitchens can register, curate diverse menus (Breakfast to Dinner), and control real-time availability with a simple open/close toggle. To ensure trust and quality, the app incorporates a rigorous admin approval workflow and a transparent commission-based payout system. By combining business management tools with community features like ratings and reviews, the app creates a sustainable marketplace for authentic, homemade food.",
            image: "/image/eathost.png",
            techStack: ["Flutter", "Firebase", "RestAPIs"],
            links: [
                { label: "Play Store", url: "https://play.google.com/store/apps/details?id=com.eatathomehost&pcampaignid=web_share" },
                { label: "App Store", url: "https://apps.apple.com/in/app/eat-at-home-host/id6535681828" }
            ],
            glowColor: "rgba(249, 115, 22, 0.3)",
        },
        {
            title: "Infix - LMS App",
            description: "Infix is an innovative school management system designed to streamline educational operations, enhance communication between stakeholders, and provide a seamless experience for students, teachers, parents, and administrators. Built with Flutter for the front end and Firebase for the backend, Infix offers a user-friendly interface and secure authentication managed via Firebase. The project consists of four modules: Student, Teacher, Parent, and Admin, each tailored to meet the specific needs of its users. Key features include attendance tracking, assignment management, real-time notifications, and performance analytics, all aimed at fostering an efficient and collaborative learning environment.",
            image: "/image/infix.png",
            techStack: ["Flutter", "Firebase"],
            links: [{ label: "Live Demo", url: "https://drive.google.com/file/d/1I2UroLQ36dF2nqGd-iOtcCzzxKd_fGAK/view?usp=sharing" }],
            glowColor: "rgba(14, 165, 233, 0.3)",
        },
        {
            title: "HealthoHolic",
            description: "HealthoHolic is a holistic fitness and wellness platform designed with a user-centric approach rooted in Human-Computer Interaction (HCI) principles. Born from extensive user research and persona generation, the prototype integrates physical fitness (Workout Scheduling, Activity Tracking, Yoga) with mental well-being (Meditation) and lifestyle management (Diet Suggestions, Nearby Centers). The interface prioritizes visual clarity and intuitive navigation, ensuring a seamless experience for users to track progress, connect socially, and locate fitness facilities without friction.",
            image: "/image/healthfigma.png",
            techStack: ["Figma"],
            links: [
                { label: "Figma", url: "https://www.figma.com/file/PNuoPtI7JYX1rKamMCSOeZ/HCI_Project_HealthoHolic?type=design&node-id=0%3A1&mode=design&t=DAwOqoYZhwAF3o1L-1" },
                { label: "Demo", url: "https://drive.google.com/file/d/1GBFJBevrFkjtBX72FMtEZNCbOh8K-eph/view?usp=sharing" }
            ],
            glowColor: "rgba(239, 68, 68, 0.3)",
        },
        {
            title: "HealthoHolic Mobile",
            description: "HealthoHolic is a holistic fitness and wellness platform designed with a user-centric approach rooted in Human-Computer Interaction (HCI) principles. Born from extensive user research and persona generation, the prototype integrates physical fitness (Workout Scheduling, Activity Tracking, Yoga) with mental well-being (Meditation) and lifestyle management (Diet Suggestions, Nearby Centers). The interface prioritizes visual clarity and intuitive navigation, ensuring a seamless experience for users to track progress, connect socially, and locate fitness facilities without friction.",
            image: "/image/healthapp.png",
            techStack: ["Flutter", "Provider"],
            links: [
                { label: "Code", url: "https://github.com/Jay-Shapariya/healthoholic-flutter-app.git" },
                { label: "Demo", url: "https://drive.google.com/file/d/1GBFJBevrFkjtBX72FMtEZNCbOh8K-eph/view?usp=sharing" }
            ],
            glowColor: "rgba(34, 197, 94, 0.3)",
        },
    ];

    return (
        <div id="project" className="bg-transparent py-20 md:py-32 relative">
            <div className="container mx-auto px-15 md:px-15 lg:px-20">
                {/* Header */}
                <motion.div
                    className="text-center mb-16"
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.8 }}
                >
                    <h3 className="text-ios-blue text-base md:text-lg font-bold mb-4 uppercase tracking-widest">
                        Selected Work
                    </h3>
                    <h4 className="text-text-primary text-3xl md:text-5xl font-bold tracking-tight">
                        Featured Projects
                    </h4>
                </motion.div>

                {/* Grid Layout - 3 Columns */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 md:gap-12">
                    {projects.map((project, index) => (
                        <ProjectCard key={project.title} project={project} index={index} />
                    ))}
                </div>
            </div>
        </div>
    );
};

// Compact Project Card Component
const ProjectCard = ({ project, index }) => {
    const { trackEvent } = useAnalytics();
    return (
        <motion.div
            className="group relative rounded-3xl overflow-hidden"
            initial={{ opacity: 0, y: 40, scale: 0.95 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: true, margin: "-50px" }}
            transition={{ ...springConfigs.gentle, delay: (index % 3) * 0.05 }}
        >
            {/* Liquid Glass Background */}
            <div className="absolute inset-0 glass-dark"></div>

            {/* Animated Glow */}
            <motion.div
                className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                style={{
                    background: `radial-gradient(circle at 50% 50%, ${project.glowColor}, transparent 70%)`
                }}
            />

            {/* Content Container */}
            <div className="relative z-10 p-6 flex flex-col h-full">
                {/* Image */}
                <motion.div
                    className="relative w-full h-96 mb-4 rounded-2xl overflow-hidden border border-white/40"
                    whileHover={{ scale: 1.05 }}
                    transition={{ type: "spring", stiffness: 300, damping: 25 }}
                >
                    <img
                        src={project.image}
                        alt={project.title}
                        className="w-full h-full object-cover"
                    />
                    {/* Overlay on hover */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                </motion.div>

                {/* Title */}
                <h3 className="text-text-primary text-xl font-bold mb-2 line-clamp-1">
                    {project.title}
                </h3>

                {/* Description */}
                <p className="text-text-secondary text-sm leading-relaxed mb-4 flex-grow">
                    {project.description}
                </p>

                {/* Tech Stack - Always Visible */}
                <div className="flex flex-wrap gap-2 mb-4">
                    {project.techStack.slice(0, 3).map((tech, i) => (
                        <span
                            key={i}
                            className="px-3 py-1.5 bg-white/30 backdrop-blur-sm rounded-lg text-xs font-semibold text-text-primary border border-white/40 hover:bg-white/50 transition-colors"
                        >
                            {tech}
                        </span>
                    ))}
                    {project.techStack.length > 3 && (
                        <span className="px-3 py-1.5 bg-white/30 backdrop-blur-sm rounded-lg text-xs font-semibold text-ios-blue border border-white/40 hover:bg-white/50 transition-colors">
                            +{project.techStack.length - 3}
                        </span>
                    )}
                </div>

                {/* Futuristic Links with Icons */}
                <div className="flex gap-2">
                    {project.links.map((link, i) => {
                        const isPlayStore = link.label === "Play Store";
                        const isAppStore = link.label === "App Store";
                        const isCode = link.label === "Code";
                        const isFigma = link.label === "Figma" || link.label === "Figma Link";

                        return (
                            <motion.a
                                key={i}
                                href={link.url}
                                target="_blank"
                                rel="noreferrer"
                                onClick={() => trackEvent('project_link_click', {
                                    project: project.title,
                                    link_label: link.label,
                                    url: link.url
                                })}
                                className="group/btn flex-1 relative overflow-hidden px-3 py-2.5 rounded-xl text-sm font-bold transition-all border backdrop-blur-sm"
                                style={{
                                    background: isPlayStore
                                        ? "linear-gradient(135deg, rgba(52, 211, 153, 0.15), rgba(16, 185, 129, 0.1))"
                                        : isAppStore
                                            ? "linear-gradient(135deg, rgba(59, 130, 246, 0.15), rgba(37, 99, 235, 0.1))"
                                            : "linear-gradient(135deg, rgba(139, 92, 246, 0.15), rgba(124, 58, 237, 0.1))",
                                    borderColor: isPlayStore
                                        ? "rgba(52, 211, 153, 0.3)"
                                        : isAppStore
                                            ? "rgba(59, 130, 246, 0.3)"
                                            : "rgba(139, 92, 246, 0.3)"
                                }}
                                whileHover={{
                                    scale: 1.05,
                                    boxShadow: isPlayStore
                                        ? "0 8px 24px rgba(52, 211, 153, 0.3)"
                                        : isAppStore
                                            ? "0 8px 24px rgba(59, 130, 246, 0.3)"
                                            : "0 8px 24px rgba(139, 92, 246, 0.3)"
                                }}
                                whileTap={{ scale: 0.95 }}
                                transition={springConfigs.bouncy}
                            >
                                {/* Shine effect */}
                                <motion.div
                                    className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent"
                                    initial={{ x: "-100%" }}
                                    whileHover={{ x: "100%" }}
                                    transition={{ duration: 0.6 }}
                                />

                                <div className="flex items-center justify-center gap-2 relative z-10">
                                    {/* Icon */}
                                    {isPlayStore && (
                                        <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                                            <path d="M3,20.5V3.5C3,2.91 3.34,2.39 3.84,2.15L13.69,12L3.84,21.85C3.34,21.6 3,21.09 3,20.5M16.81,15.12L6.05,21.34L14.54,12.85L16.81,15.12M20.16,10.81C20.5,11.08 20.75,11.5 20.75,12C20.75,12.5 20.53,12.9 20.18,13.18L17.89,14.5L15.39,12L17.89,9.5L20.16,10.81M6.05,2.66L16.81,8.88L14.54,11.15L6.05,2.66Z" />
                                        </svg>
                                    )}
                                    {isAppStore && (
                                        <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                                            <path d="M18.71,19.5C17.88,20.74 17,21.95 15.66,21.97C14.32,22 13.89,21.18 12.37,21.18C10.84,21.18 10.37,21.95 9.1,22C7.79,22.05 6.8,20.68 5.96,19.47C4.25,17 2.94,12.45 4.7,9.39C5.57,7.87 7.13,6.91 8.82,6.88C10.1,6.86 11.32,7.75 12.11,7.75C12.89,7.75 14.37,6.68 15.92,6.84C16.57,6.87 18.39,7.1 19.56,8.82C19.47,8.88 17.39,10.1 17.41,12.63C17.44,15.65 20.06,16.66 20.09,16.67C20.06,16.74 19.67,18.11 18.71,19.5M13,3.5C13.73,2.67 14.94,2.04 15.94,2C16.07,3.17 15.6,4.35 14.9,5.19C14.21,6.04 13.07,6.7 11.95,6.61C11.8,5.46 12.36,4.26 13,3.5Z" />
                                        </svg>
                                    )}
                                    {isCode && (
                                        <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                            <path d="M9 19c-4.3 1.4-4.3-2.5-6-3m12 5v-3.5c0-1 .1-1.4-.5-2c2.8-.3 5.5-1.4 5.5-6a4.6 4.6 0 00-1.3-3.2 4.2 4.2 0 00-.1-3.2s-1.1-.3-3.5 1.3a12.3 12.3 0 00-6.2 0C7.7 2.1 6.6 2.4 6.6 2.4a4.2 4.2 0 00-.1 3.2A4.6 4.6 0 005.2 9c0 4.6 2.7 5.7 5.5 6-.6.6-.6 1.2-.5 2V21" />
                                        </svg>
                                    )}
                                    {isFigma && (
                                        <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                                            <path d="M15.5 2H8.5a5.5 5.5 0 000 11h7a5.5 5.5 0 000-11zm0 11H12v11a5.5 5.5 0 005.5-5.5V13z" />
                                        </svg>
                                    )}
                                    {!isPlayStore && !isAppStore && !isCode && !isFigma && (
                                        <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                            <path d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6M15 3h6v6M10 14L21 3" />
                                        </svg>
                                    )}

                                    <span className="text-text-primary">{link.label}</span>
                                </div>
                            </motion.a>
                        );
                    })}
                </div>
            </div>
        </motion.div>
    );
};

export default Project;
