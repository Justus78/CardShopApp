import React, { useEffect, useState } from 'react'
import Navbar from '../../../Components/Admin/Navbar'
import { getAllTradeInsAdmin } from '../../../Services/TradeInService';
import TableHeader from '../../../Components/Admin/TableHeader';
import TradeStatusGroup from '../../../Components/User/TradeIn/TradeStatusGroup';
import { TradeInStatusLabels } from "../../../Context/Constants/TradeInStatusLabels";
import { TradeInStatusColors } from "../../../Context/Constants/TradeInStatusColors";
import { useNavigate } from 'react-router-dom';
import TradeIn from '../../../Components/Admin/TradeIn';
import { useTradeIns } from '../../../Hooks/User/UserTradeIns';
import MetaSummaryPill from '../../../Components/User/TradeIn/MetaSummaryPill';
import { TradeInStatusDotColors } from '../../../Context/Constants/TradeInStatusDotColors';
import { ArrowUp, ArrowDown , AlignJustify} from 'lucide-react'
import { adminTradeIns } from '../../../Hooks/Admin/AdminTradeIns';

const TradeInHome = () => {
    const [loading, setLoading] = useState(false);
    const [trades, setTrades] = useState([]);
    const navigate = useNavigate();

    const SORT_OPTIONS = [
        { value: "newest", label: "Newest", icon: <ArrowDown size={12} /> },
        { value: "oldest", label: "Oldest", icon: <ArrowUp size={12} /> },
        { value: "status", label: "Status",  icon: <AlignJustify size={12} /> },
    ];

    const {
        getProgressPercent,
        statusFilter,
        setStatusFilter,
        sortOption,
        setSortOption,
        groupedTrades
    } = adminTradeIns();

    console.log(groupedTrades)

    const totalTrades = Object.values(groupedTrades).flat().length;
return(
    <>
        <Navbar />
        <div className="min-h-screen text-white pt-28">
            <div className="max-w-6xl mx-auto p-6">
                {/** list of trade ins */}
                <section>
                    <div className="mb-10">
                        <TableHeader title="Trade-in dashboard" />
                        <p className="text-sm text-gray-500 mt-1">
                        Manage and track your card trade-ins
                        </p>
                        <div className="flex flex-wrap gap-2 mt-3">
                    
                        {Object.entries(groupedTrades).map(([status, trades]) => (
                            <MetaSummaryPill
                            key={status}
                            color={TradeInStatusDotColors[status]}
                            label={`${trades.length} ${TradeInStatusLabels[status].toLowerCase()}`}
                            />
                        ))}
                        </div>
                    </div>

                    {/* Filter + Sort bar */}
                    <div className="flex flex-wrap items-center justify-between gap-3 bg-white/5 backdrop-blur-sm border border-gray-800 rounded-lg px-4 py-3 mb-6">
                        {/* Status pills */}
                        <div className="flex flex-wrap gap-2">
                        <button
                            onClick={() => setStatusFilter(null)}
                            className={`inline-flex items-center px-3 py-1 rounded-full text-xs border transition-all ${
                            statusFilter === null
                                ? "border-purple-600 bg-purple-950/50 text-purple-300 font-semibold"
                                : "border-gray-700 text-gray-500 hover:border-gray-500"
                            }`}
                        >
                            All statuses
                        </button>

                        {Object.entries(TradeInStatusLabels).map(([key, label]) => (
                            <button
                            key={key}
                            onClick={() => setStatusFilter(Number(key))}
                            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs border transition-all ${
                                statusFilter === Number(key)
                                ? "border-purple-600 bg-purple-950/50 text-purple-300 font-semibold"
                                : "border-gray-700 text-gray-500 hover:border-gray-500"
                            }`}
                            >
                            <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${TradeInStatusDotColors[key]}`} />
                            {label}
                            </button>
                        ))}
                        </div>

                        {/* Sort buttons */}
                        <div className="flex items-center gap-1">
                            <span className="text-[11px] text-gray-600 mr-1">Sort:</span>
                            {SORT_OPTIONS.map((opt, i) => (
                            <React.Fragment key={opt.value}>
                                {i > 0 && <span className="w-px h-4 bg-gray-800" />}
                                <button
                                onClick={() => setSortOption(opt.value)}
                                className={`inline-flex items-center gap-1 px-3 py-1 rounded-md text-xs border transition-all ${
                                    sortOption === opt.value
                                    ? "bg-gray-800 border-gray-600 text-gray-200 font-semibold"
                                    : "border-transparent text-gray-500 hover:text-gray-300"
                                }`}
                                >
                                <span aria-hidden="true">{opt.icon}</span> {opt.label}
                                </button>
                            </React.Fragment>
                            ))}
                        </div>
                    </div>
                    {/* Trade cards grid */}
                    {Object.keys(groupedTrades).length > 0 ? (
                        Object.entries(groupedTrades).map(([status, trades]) => (
                        <TradeStatusGroup key={status} status={status} trades={trades} getProgressPercent={getProgressPercent} mode='admin' />
                        ))
                        ) : (
                        <p className="text-sm text-gray-600">You have no past trade-ins.</p>
                    )}
                </section>    
            </div>
        </div>    
    </>    
)
}

export default TradeInHome