import { useState, useRef } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "../ui/Dialog";
import { Button } from "../ui/Button";
import { ArrowUpTrayIcon, DocumentArrowDownIcon, XMarkIcon } from "@heroicons/react/24/outline";
import { parseCSV, downloadSampleTemplate } from "../../utils/importLeadsHelper";
import { leadsAPI } from "../../utils/api";
import toast from 'react-hot-toast';

export default function ImportLeadsModal({ isOpen, onClose, onSuccess }) {
    const [file, setFile] = useState(null);
    const [uploading, setUploading] = useState(false);
    const [stats, setStats] = useState(null);
    const fileInputRef = useRef(null);

    const handleFileChange = (e) => {
        const selectedFile = e.target.files[0];
        if (selectedFile) {
            if (selectedFile.type !== "text/csv" && !selectedFile.name.endsWith('.csv')) {
                toast.error("Please upload a valid CSV file");
                return;
            }
            setFile(selectedFile);
            setStats(null);
        }
    };

    const handleDrop = (e) => {
        e.preventDefault();
        const selectedFile = e.dataTransfer.files[0];
        if (selectedFile) {
            if (selectedFile.type !== "text/csv" && !selectedFile.name.endsWith('.csv')) {
                toast.error("Please upload a valid CSV file");
                return;
            }
            setFile(selectedFile);
            setStats(null);
        }
    };

    const handleUpload = async () => {
        if (!file) return;

        setUploading(true);
        try {
            const parsedData = await parseCSV(file);

            console.log("Parsed CSV Data:", parsedData); // DEBUG: Check what is being parsed

            if (parsedData.length === 0) {
                toast.error("The CSV file is empty");
                setUploading(false);
                return;
            }

            console.log("Sending to API:", { leads: parsedData }); // DEBUG

            // Call API
            const response = await leadsAPI.importLeads({ leads: parsedData });
            console.log("API Response:", response); // DEBUG

            if (response.data && response.data.success) {
                setStats({
                    total: response.data.total || parsedData.length,
                    imported: response.data.imported || 0
                });
                toast.success(`Successfully imported ${response.data.imported} leads`);
                if (onSuccess) onSuccess();
                // Don't close immediately so user can see stats
            } else {
                console.error("Import failed with response:", response);
                toast.error("Import failed. Please check the console for details.");
            }
        } catch (error) {
            console.error("Import failed:", error);
            const errMsg = error.response?.data?.message || error.message || "Failed to import leads";
            toast.error(errMsg);
        } finally {
            setUploading(false);
        }
    };

    const handleClose = () => {
        setFile(null);
        setStats(null);
        onClose();
    };

    // If stats are shown, show a success view
    if (stats) {
        return (
            <Dialog open={isOpen} onOpenChange={handleClose}>
                <DialogContent className="sm:max-w-md rounded-sm border-slate-200 shadow-sm p-6">
                    <DialogHeader>
                        <DialogTitle className="text-xl font-semibold">Import Complete</DialogTitle>
                    </DialogHeader>
                    <div className="py-6 text-center space-y-4">
                        <div className="bg-emerald-50 text-emerald-600 p-4 rounded-full w-16 h-16 mx-auto flex items-center justify-center border border-emerald-100 shadow-sm">
                            <ArrowUpTrayIcon className="h-8 w-8" />
                        </div>
                        <div>
                            <p className="text-lg font-semibold text-slate-900">{stats.imported} Leads Imported</p>
                            <p className="text-slate-500 text-sm mt-1">out of {stats.total} entries found</p>
                        </div>
                        <Button onClick={handleClose} className="w-full mt-4 bg-primary hover:bg-blue-600 text-white rounded-sm h-10 font-medium">
                            Done
                        </Button>
                    </div>
                </DialogContent>
            </Dialog>
        );
    }

    return (
        <Dialog open={isOpen} onOpenChange={handleClose}>
            <DialogContent className="sm:max-w-md rounded-sm border-slate-200 shadow-sm p-6">
                <DialogHeader>
                    <DialogTitle className="text-xl font-semibold text-slate-900">Import Leads</DialogTitle>
                </DialogHeader>

                <div className="space-y-4 py-4 text-left">
                    {/* Instructions */}
                    <div className="bg-blue-50 border border-blue-100 rounded-sm p-4 text-sm text-blue-700 flex flex-col sm:flex-row gap-3 justify-between items-start sm:items-center shadow-sm">
                        <span className="font-medium">Use the sample template to format your data.</span>
                        <button
                            onClick={downloadSampleTemplate}
                            className="flex items-center hover:text-primary transition-colors underline decoration-blue-500/30 underline-offset-4 whitespace-nowrap shrink-0"
                        >
                            <DocumentArrowDownIcon className="h-4 w-4 mr-1.5" />
                            Download Template
                        </button>
                    </div>

                    {/* File Upload Area */}
                    <div
                        className={`border-2 border-dashed rounded-sm p-8 text-center transition-all cursor-pointer ${file ? 'border-primary bg-blue-50/50' : 'border-slate-300 hover:border-primary/50 hover:bg-slate-50'
                            }`}
                        onDragOver={(e) => e.preventDefault()}
                        onDrop={handleDrop}
                        onClick={() => fileInputRef.current?.click()}
                    >
                        <input
                            type="file"
                            ref={fileInputRef}
                            accept=".csv"
                            onChange={handleFileChange}
                            className="hidden"
                        />

                        {file ? (
                            <div className="flex flex-col items-center">
                                <div className="h-12 w-12 rounded-sm bg-blue-50 flex items-center justify-center mb-3 border border-blue-100">
                                    <DocumentArrowDownIcon className="h-6 w-6 text-primary" />
                                </div>
                                <p className="font-semibold text-sm text-slate-900 break-all">{file.name}</p>
                                <p className="text-xs text-slate-500 mt-1 font-medium">{(file.size / 1024).toFixed(1)} KB</p>
                                <button
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        setFile(null);
                                    }}
                                    className="mt-4 text-xs text-red-600 hover:text-red-700 font-semibold flex items-center gap-1.5 p-1"
                                >
                                    <XMarkIcon className="h-3.5 w-3.5" /> Remove file
                                </button>
                            </div>
                        ) : (
                            <div className="flex flex-col items-center">
                                <div className="h-12 w-12 rounded-sm bg-slate-50 border border-slate-200 flex items-center justify-center mb-4 text-slate-400 group-hover:bg-white group-hover:text-primary transition-colors">
                                    <ArrowUpTrayIcon className="h-6 w-6" />
                                </div>
                                <p className="text-slate-700 font-semibold text-sm">Click to upload or drag & drop</p>
                                <p className="text-xs text-slate-500 mt-1 font-medium">CSV files only</p>
                            </div>
                        )}
                    </div>

                    <div className="flex justify-end gap-3 pt-4">
                        <Button
                            variant="outline"
                            onClick={handleClose}
                            disabled={uploading}
                            className="border-slate-300 text-slate-700 hover:bg-slate-50 rounded-sm h-9 px-4 font-medium"
                        >
                            Cancel
                        </Button>
                        <Button
                            onClick={handleUpload}
                            disabled={!file || uploading}
                            className="bg-primary hover:bg-blue-600 text-white rounded-sm h-9 px-6 font-medium shadow-sm transition-colors"
                        >
                            {uploading ? 'Importing...' : 'Import Leads'}
                        </Button>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
}
