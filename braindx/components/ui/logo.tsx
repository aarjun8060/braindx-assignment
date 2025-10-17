import { Brain } from "lucide-react";

const Logo = () => {
    return (
        <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-gradient-primary rounded-lg flex items-center justify-center">
                <Brain className="w-5 h-5 text-foreground" />
            </div>
            <span className="text-xl font-bold text-primary">BrainyDX</span>
        </div>
    );
}
 
export default Logo;