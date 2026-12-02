import {Hero} from "@/components/Hero";
import {Smooth,FixedNav} from "@/components/Smooth";
import {Selection} from "@/components/Selection";
import {Portfolio} from "@/components/Portfolio";
import {PortfolioProvider,ModeDock} from "@/components/PortfolioContext";
export default function Page(){return <PortfolioProvider><a className="skip-link" href="#work">Skip to work</a><Smooth/><FixedNav/><main id="main"><Hero/><Portfolio/></main><ModeDock/><Selection/></PortfolioProvider>;}
