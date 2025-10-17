import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
    DialogFooter
} from "@/components/ui/dialog";
import {
    Command,
    CommandInput,
    CommandList,
    CommandEmpty,
    CommandGroup,
    CommandItem,
    CommandSeparator,
    
} from "@/components/ui/command";

const SearchDialog = ({
    isOpenDialog,
    setIsOpenDialog
} : {
    isOpenDialog: boolean;
    setIsOpenDialog: (value: boolean) => void;
}) => {
    return (
        <Dialog open={isOpenDialog} onOpenChange={setIsOpenDialog}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Search</DialogTitle>
                    <DialogDescription>
                        Use this dialog to search for anything.
                    </DialogDescription>
                </DialogHeader>
                <DialogContent>
                    <Command className="rounded-lg border shadow-md md:min-w-[450px]">
                        <CommandInput placeholder="Type a command or search..." />
                        <CommandList>
                            <CommandEmpty>No results found.</CommandEmpty>
                            <CommandGroup heading="Suggestions">
                                <CommandItem>
                                    <span>Calendar</span>
                                </CommandItem>
                                <CommandItem>
                            
                                    <span>Search Emoji</span>
                                </CommandItem>
                                <CommandItem disabled>
                             
                                    <span>Calculator</span>
                                </CommandItem>
                            </CommandGroup>
                            <CommandSeparator />
                        </CommandList>
                    </Command>
                </DialogContent>
                <DialogFooter>
                    <Button type="submit">Search</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}

export default SearchDialog;