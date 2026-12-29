//QRCodeWidget.jsx
import { useState, useEffect, useContext, useRef } from 'react';
import { isPortfolioWidgetsA11yEnabled } from '@/shared/config/portfolioWidgetsA11y';
import { useAccessibleDialog } from '../../blocks/useAccessibleDialog';
import QRDisplay from './QRDisplay';
import QRCodeForm from './QRCodeForm';
import {BsQrCodeScan as QRIcon} from 'react-icons/bs';
import { FaPlus as PlusIcon } from 'react-icons/fa';
import { Trash2Icon } from 'lucide-react';
import { toast } from 'react-toastify';
import authAxios from "@/shared/api/axiosAuth";
import { AuthContext } from "@/shared/context/AuthContext";
import axios from 'axios';
import { createPortal } from 'react-dom';
import { logApiError } from "@/shared/api/safeLog";

function QRFormPortal({
    portfolioId,
    portfolioType,
    selectedForm,
    setSelectedForm,
    setSelectedQR,
    setQRCodes,
    widgetsA11y,
}) {
    const dialogRef = useRef(null);
    const closeForm = () => setSelectedForm(null);
    useAccessibleDialog({
        isOpen: selectedForm === 'qr' && widgetsA11y,
        onClose: closeForm,
        dialogRef,
    });

    if (selectedForm !== 'qr') return null;

    const inner = (
        <div 
            className="fixed inset-0 z-[10000] flex items-center justify-center bg-black/40 p-4"
            onClick={closeForm} 
        >
            <div 
            ref={widgetsA11y ? dialogRef : undefined}
            role={widgetsA11y ? 'dialog' : undefined}
            aria-modal={widgetsA11y ? 'true' : undefined}
            aria-label={widgetsA11y ? 'Add QR code' : undefined}
            onClick={(e) => e.stopPropagation()} 
            className="bg-white rounded-xl shadow-2xl w-full max-w-md max-h-[90vh] overflow-y-auto"
            >
            {widgetsA11y && (
                <div className="flex justify-end p-2">
                <button type="button" className="text-sm text-gray-600" onClick={closeForm}>Close</button>
                </div>
            )}
            <QRCodeForm
                portfolioId={portfolioId}
                portfolioType={portfolioType}
                onClose={closeForm}
                onSuccess={(newQR) => {
                setQRCodes((prev) => [...prev, newQR]);
                setSelectedQR(newQR);
                setSelectedForm(null);
                }}
            />
            </div>
        </div>
    );

    return createPortal(inner, document.body);
}

export default function QRCodeWidget({ 
    portfolioId, 
    portfolioType, 
    checkIfCreator, 
    selectedWidget: selectedQR, 
    setSelectedWidget: setSelectedQR, 
    selectedForm, 
    setSelectedForm}) {

    const [QRCodes, setQRCodes] = useState([]);
    const { user, loading: authLoading } = useContext(AuthContext);
    

    useEffect(() => {
        if (authLoading) return; // Wait for auth state to load
        const fetchQRCodes = async () => {
        try {
            let res;
            if(user) {
            res = await authAxios.get(
                `${import.meta.env.VITE_BACKEND_API}/api/qr-codes/byPortfolio?portfolioId=${portfolioId}&type=${portfolioType}`
            );
            setQRCodes(res.data);
            
            return;
            }else {
            res = await axios.get(
                `${import.meta.env.VITE_BACKEND_API}/api/qr-codes/public/byPortfolio?portfolioId=${portfolioId}&type=${portfolioType}`
            );
            }
            
            setQRCodes(res.data);
            
        } catch (error) {
            logApiError(error, "Error fetching QR IDs");
        }
        };
        fetchQRCodes();
    }, [portfolioId, portfolioType, user, authLoading]);

    //delete QR code function
    const deleteQRCode = async (qrId) => {
        try {
        await authAxios.delete(`${import.meta.env.VITE_BACKEND_API}/api/qr-codes/${qrId}`);
        setQRCodes((prev) => prev.filter(qr => qr._id !== qrId));
        toast.success('QR code deleted successfully');
        }
        catch (error) {
        toast.error('Failed to delete QR code');
        logApiError(error, "Error deleting QR code");
        }
    };

    //toggle QR code active state
    const toggleActive = async (QRCode) => {
        try {
        const res = await authAxios.patch(`${import.meta.env.VITE_BACKEND_API}/api/qr-codes/${QRCode._id}/toggleActive`);
        setQRCodes((prev) => prev.map(qr => qr._id === QRCode._id ? { ...qr, active: res.data.active } : qr));
        toast.success(`QR code ${res.data.active ? 'activated' : 'deactivated'} successfully`);
        } catch (error) {
        toast.error('Failed to toggle QR code state');
        logApiError(error, "Error toggling QR code state");
        }
    };

    const widgetsA11y = isPortfolioWidgetsA11yEnabled();

    return (
        <>
            <QRFormPortal
                portfolioId={portfolioId}
                portfolioType={portfolioType}
                selectedForm={selectedForm}
                setSelectedForm={setSelectedForm}
                setSelectedQR={setSelectedQR}
                setQRCodes={setQRCodes}
                widgetsA11y={widgetsA11y}
            />

            {/* QR Codes List */}
            {QRCodes && QRCodes.map((QRCode) => (
                // only show QR codes that are active or if user is creator of portfolio
                (QRCode.active || checkIfCreator()) && (
                <div key={QRCode._id} className="flex flex-col items-start">
                    <div className={widgetsA11y ? 'flex items-center gap-2' : ''}>
                    {widgetsA11y ? (
                        <>
                        <button
                            type="button"
                            className={`flex items-center gap-3 p-3 ${selectedQR?._id === QRCode._id ? 'bg-blue-600' : 'bg-white'} text-blue-600 rounded-2xl shadow-xl hover:scale-105 transition-transform`}
                            onClick={() => setSelectedQR(selectedQR?._id === QRCode._id ? null : QRCode)}
                        >
                            <QRIcon className={`w-5 h-5 shrink-0 ${selectedQR?._id === QRCode._id ? 'text-white' : 'text-blue-600'}`} />
                            <span className={`text-sm font-medium ${selectedQR?._id === QRCode._id ? 'text-white' : 'text-blue-600'} whitespace-nowrap`}>
                            {QRCode.title}
                            </span>
                        </button>
                        {checkIfCreator() && (
                            <>
                            <button
                                type="button"
                                role="switch"
                                aria-checked={Boolean(QRCode.active)}
                                aria-label={`${QRCode.active ? 'Deactivate' : 'Activate'} QR code ${QRCode.title}`}
                                onClick={() => toggleActive(QRCode)}
                                className={`relative w-10 h-5 flex items-center rounded-full p-1 cursor-pointer transition-colors duration-300 ${
                                QRCode.active ? 'bg-blue-700 ' : 'bg-slate-400'
                                }`}
                            >
                                <span
                                className={`bg-white w-3 h-3 rounded-full shadow-md transform transition-transform duration-300 ${
                                    QRCode.active ? 'translate-x-5' : 'translate-x-0'
                                }`}
                                />
                            </button>
                            <button
                                type="button"
                                className="p-2 bg-red-500 text-white rounded-xl shadow-xl hover:bg-red-600"
                                aria-label={`Delete QR code ${QRCode.title}`}
                                onClick={() => {
                                if (window.confirm('Are you sure you want to delete this QR code?')) {
                                    deleteQRCode(QRCode._id);
                                }
                                }}
                            >
                                <Trash2Icon className="w-5 h-5 shrink-0" aria-hidden />
                            </button>
                            </>
                        )}
                        </>
                    ) : (
                    <button
                        className={`flex items-center  gap-3 p-3 mx-auto ${selectedQR?._id === QRCode._id ? 'bg-blue-600' : 'bg-white'}  text-blue-600 rounded-2xl shadow-xl hover:scale-105 transition-transform`}
                        onClick={() => setSelectedQR(selectedQR?._id === QRCode._id ? null : QRCode)}
                    >
                        <QRIcon className={`w-5 h-5 shrink-0 ${selectedQR?._id === QRCode._id ? 'text-white' : 'text-blue-600'}`} />
                        <span className={`text-sm font-medium ${selectedQR?._id === QRCode._id ? 'text-white' : 'text-blue-600'} whitespace-nowrap`}>
                        {QRCode.title}
                        </span>

                    {checkIfCreator() && (
                        <div
                        onClick={(e) => {
                        e.stopPropagation();
                        toggleActive(QRCode);
                        }}
                        className={`relative w-10 h-5 flex items-center rounded-full p-1 cursor-pointer transition-colors duration-300 ml-auto mr-2 ${
                        QRCode.active ? 'bg-blue-700 ' : 'bg-slate-400'
                        }`}
                    >
                        <div
                        className={`bg-white w-3 h-3 rounded-full shadow-md transform transition-transform duration-300 ${
                            QRCode.active ? 'translate-x-5' : 'translate-x-0'
                        }`}
                        />
                    </div>)}
                    {checkIfCreator() && (
                        <div
                        className="p-2 bg-red-500 text-white rounded-xl shadow-xl hover:bg-red-600"
                        onClick={(e) => {
                            e.stopPropagation();
                            if (window.confirm('Are you sure you want to delete this QR code?')) {
                            deleteQRCode(QRCode._id);
                            }
                        }}
                        >
                        <Trash2Icon className="w-5 h-5 shrink-0" />
                        </div>
                    )}
                    </button>
                    )}
                    </div>

                    {/* Expanded QR Panel */}
                    <div className={`transition-all duration-200 origin-top overflow-hidden ${
                    selectedQR?._id === QRCode._id
                        ? 'opacity-100 scale-y-100 max-h-96 mt-2'
                        : 'opacity-0 scale-y-95 max-h-0 pointer-events-none'
                    }`}>
                    <div className="bg-white rounded-2xl shadow-xl ">
                        <QRDisplay qrObject={QRCode} />
                    </div>
                    </div>
                </div>
                )
            ))}

            {/* add new QR code button */}
            
            {checkIfCreator() && (
            <button
                className="flex items-center gap-3 p-3  bg-white text-blue-600 rounded-2xl shadow-xl hover:scale-105 transition-transform w-fit"
                onClick={() => {
                setSelectedForm('qr');
                }}
            >
                <PlusIcon className="w-5 h-5 shrink-0" />
                <div className="text-sm font-medium">Add New QR Code</div>
            </button>
            )}


        </>
    );
}
        