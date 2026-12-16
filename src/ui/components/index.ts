// Export web renderers as the default UI components
// This allows us to swap them later or add logic
export { Button, buttonVariants } from '../renderers/web/button';
export {
  Card,
  CardHeader,
  CardFooter,
  CardTitle,
  CardDescription,
  CardContent,
} from '../renderers/web/card';
export {
  Dialog,
  DialogPortal,
  DialogOverlay,
  DialogClose,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogFooter,
  DialogTitle,
  DialogDescription,
} from '../renderers/web/dialog';
export { Input } from '../renderers/web/input';
export { Label } from '../renderers/web/label';
export { Badge, badgeVariants } from '../renderers/web/badge';
export { Skeleton } from '../renderers/web/skeleton';
export { Toaster } from '../renderers/web/sonner';
export { toast } from 'sonner';
export {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuCheckboxItem,
  DropdownMenuRadioItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuGroup,
  DropdownMenuPortal,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuRadioGroup,
} from '../renderers/web/dropdown-menu';
export { Separator } from '../renderers/web/separator';
export { Tabs, TabsList, TabsTrigger, TabsContent } from '../renderers/web/tabs';
export { Progress } from '../renderers/web/progress';
export { Slider } from '../renderers/web/slider';
export { Dropzone } from '../renderers/web/dropzone';
export type { FileRejection, FileRejectionReason } from '../headless/useDropzone';
export {
  Sheet,
  SheetPortal,
  SheetOverlay,
  SheetTrigger,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetFooter,
  SheetTitle,
  SheetDescription,
} from '../renderers/web/sheet';
