import React from 'react';
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "./ui/alert-dialog";
import { AlertCircle, CheckCircle2, Info, XCircle } from 'lucide-react';
import { cn } from '../lib/utils';

interface AlertBoxProps {
    isOpen: boolean;
    onClose: () => void;
    title: string;
    message: string;
    type?: 'success' | 'error' | 'warning' | 'info';
    onConfirm?: () => void;
    confirmText?: string;
    cancelText?: string;
}

const AlertBox: React.FC<AlertBoxProps> = ({
    isOpen,
    onClose,
    title,
    message,
    type = 'info',
    onConfirm,
    confirmText = 'Continue',
    cancelText = 'Cancel',
}) => {

    const getIcon = () => {
        switch (type) {
            case 'success':
                return <CheckCircle2 className="w-12 h-12 text-emerald-500" />;
            case 'error':
                return <XCircle className="w-12 h-12 text-red-500" />;
            case 'warning':
                return <AlertCircle className="w-12 h-12 text-amber-500" />;
            default:
                return <Info className="w-12 h-12 text-blue-500" />;
        }
    };

    const getButtonColor = () => {
        switch (type) {
            case 'success': return 'bg-emerald-600 hover:bg-emerald-700';
            case 'error': return 'bg-red-600 hover:bg-red-700';
            case 'warning': return 'bg-amber-600 hover:bg-amber-700';
            default: return 'bg-indigo-600 hover:bg-indigo-700';
        }
    };

    return (
        <AlertDialog open={isOpen} onOpenChange={onClose}>
            <AlertDialogContent className="max-w-md">
                <AlertDialogHeader className="flex flex-col items-center text-center">
                    <div className="mb-4 p-3 rounded-full bg-slate-50">
                        {getIcon()}
                    </div>
                    <AlertDialogTitle className="text-xl font-bold text-slate-900">
                        {title}
                    </AlertDialogTitle>
                    <AlertDialogDescription className="text-center text-slate-500 pt-2">
                        {message}
                    </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter className="sm:justify-center gap-2 mt-4 w-full">
                    {onConfirm && (
                        <AlertDialogCancel
                            onClick={onClose}
                            className="w-full sm:w-auto"
                        >
                            {cancelText}
                        </AlertDialogCancel>
                    )}
                    <AlertDialogAction
                        onClick={() => {
                            if (onConfirm) {
                                onConfirm();
                            } else {
                                onClose();
                            }
                        }}
                        className={cn("w-full sm:w-auto", getButtonColor())}
                    >
                        {confirmText || (onConfirm ? 'Confirm' : 'Okay')}
                    </AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    );
};

export default AlertBox;
