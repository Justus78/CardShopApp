import { useEffect, useMemo, useState } from "react";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";

import {
    getAllTradeInsAdmin,
    cancelTradeIn
} from '../../Services/TradeInService'


export const adminTradeIns = () => {
    const [loading, setLoading] = useState(false);
    const [statusFilter, setStatusFilter] = useState(null);
    const [sortOption, setSortOption] = useState("newest");
    const [trades, setTrades] = useState(null)

    const navigate = useNavigate();

    const tradeSteps = [
        { status: 1, label: "Submitted" },
        { status: 3, label: "Shipped" },
        { status: 4, label: "Received" },
        { status: 8, label: "Completed" },
    ];

    useEffect(() => {
        getTradesForAdmin();
    }, [])

    const getTradesForAdmin = async () => {
        try {
            setLoading(true)
            const res = await getAllTradeInsAdmin();
            
            setTrades(res)
        } catch (err) {
            toast.error(err.message)
            console.log(err.message)
        } finally {
            setLoading(false)
        } // end try catch

    } // end get trades

    const groupedTrades = useMemo(() => {
        let result = trades ? [...trades] : []

        if (statusFilter !== null) {
            result = result.filter(t => t.status === statusFilter)
        }

        switch (sortOption) {
            case "newest":
                result.sort((a, b) => b.id - a.id);
                break;
            case "oldest":
                result.sort((a, b) => a.id - b.id)
                break;
            case "status":
                result.sort((a, b) => a.status- b.status)
                break;
        }

        const groups = {}; // create groups for sorting trades

        // iterate all trades and place them in the correct group by status
        result.forEach(trade => {
            // creates group for status if not one already
            if(!groups[trade.status]) groups[trade.status] = []
            // adds the trade to the correct group
            groups[trade.status].push(trade);
        })
        return groups;
    }, [trades, statusFilter, sortOption])

    // in case admin needs to cancel a trade
    const cancelTrade = async (trade) => {
        try {
            setLoading(true);
            await cancelTradeIn(trade.id);
            refreshTrades();
        } catch (err) {
            toast.error(err.message);
        } finally {
            setLoading(false);
        }
    };

    const getProgressPercent = (status) => { 
    let currentIndex = 0; 
    
    for (let i = 0; i < tradeSteps.length; i++) { 
        if (status >= tradeSteps[i].status) { 
            currentIndex = i; 
        }} // end for loop
        
         return (currentIndex / (tradeSteps.length - 1)) * 100; 
    };
    
    return {
        getProgressPercent,
        loading,
        statusFilter,
        setStatusFilter,
        sortOption,
        setSortOption,
        cancelTrade,
        groupedTrades
    };

    } // end export