import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";

import {
  getTradeInByIdAdmin,
  submitFinalOfferFromAdmin,
  updateTradeInItemFinalValue,
} from "../../../Services/TradeInService";

import Navbar from "../../../Components/Admin/Navbar";
import TableHeader from "../../../Components/Admin/TableHeader";

import TradeInItemListWithPreview from "../../../Components/User/TradeIn/TradeInItemListWithPreview";
import { TradeInStatus } from "../../../Context/Constants/TradeInStatus";
import { TradeInStatusLabels } from "../../../Context/Constants/TradeInStatusLabels";
import { TradeInStatusColors } from "../../../Context/Constants/TradeInStatusColors";
import LoadingOverlay from '../../../Components/LoadingSpinners/LoadingOverlay'
import TradeCodeBadge from "../../../Components/User/TradeIn/TradeCodeBadge";
import StatusPill from "../../../Components/User/TradeIn/StatusPill";
import Button from "../../../Components/Button";

export const UpdateTradeIn = () => {
  const { id } = useParams();

  const [trade, setTrade] = useState(null);
  const [finalValues, setFinalValues] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

    const loadTrade = async () => {
      try {
        setLoading(true);
        const res = await getTradeInByIdAdmin(id);
        setTrade(res);
      } catch (err) {
        setError(err.message || "Failed to load trade.");
      } finally {
        setLoading(false);
      }
    };

  // Fetch trade on load
  useEffect(() => {
    loadTrade();
  }, [id]);

  // Map initial final values for inputs
  useEffect(() => {
    if (!trade) return;

    const map = {};
    trade.items.forEach(i => {
      map[i.id] = i.finalUnitValue ?? "";
    });

    console.log(trade)

    setFinalValues(map);
  }, [trade]);

  // Save individual item final value
  const handleFinalValueBlur = async (itemId) => {
    const raw = finalValues[itemId];

    if (raw === "") return;

    const value = parseFloat(raw);
    if (isNaN(value) || value < 0) return;

    try {
      await updateTradeInItemFinalValue(itemId, value);

      // optimistic UI update
      setTrade(prev => ({
        ...prev,
        items: prev.items.map(i =>
          i.id === itemId ? { ...i, finalUnitValue: value } : i
        ),
      }));
    } catch (err) {
      console.error(err);
    }
  };

  // Submit final offer
  const submitFinalOffer = async () => {
    try {
      setLoading(true);
      await submitFinalOfferFromAdmin(trade.id);
      loadTrade();
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const canSubmitOffer =
  trade?.status === TradeInStatus.Received ||
  trade?.status === TradeInStatus.UnderReview;
  

  const hasUnsetPrices =
    trade?.items?.some(i => i.finalUnitValue == null);

  if (loading) return <LoadingOverlay />

  return (
    <>
      <Navbar />
      <div className="min-h-screen bg-gray-900 text-white pt-28">
        <div className="max-w-6xl mx-auto p-6">
          <TableHeader title="Trade In Review" />
          {error && <p className="text-red-500">{error}</p>}

          {trade && (
            <section className="mb-12">
              <div className="bg-white/5 backdrop-blur-sm border border-gray-800 border-t-2 mb-3 border-t-purple-600 rounded-xl p-6">
                <div className="flex gap-4 mb-2">
                    <TradeCodeBadge code={trade.tradeCode || "No Tradecode"} />
                    <StatusPill status={trade.status} />
                </div>

                <p><strong>User:</strong> {trade.userEmail}</p>
                <p><strong>ID:</strong> {trade.id}</p>
                <p>
                  <strong>Started:</strong>{" "}
                  {new Date(trade.createdAt).toLocaleString()}
                </p>

                <p className={`${TradeInStatusColors[trade.status]} mt-2`}>
                  <strong>Status:</strong>{" "}
                  {TradeInStatusLabels[trade.status]}
                </p>
              </div>
              <div className="bg-white/5 backdrop-blur-sm border border-gray-800 border-t-2 border-t-purple-600 rounded-xl p-6">

              <TradeInItemListWithPreview
                items={trade.items}
                mode="admin"
                finalValues={finalValues}
                isLocked={!canSubmitOffer}
                onFinalValueChange={(itemId, value) =>
                  setFinalValues(prev => ({
                    ...prev,
                    [itemId]: value,
                  }))
                }
                onFinalValueBlur={handleFinalValueBlur}
              >
                <button
                  disabled={!canSubmitOffer || hasUnsetPrices || loading}
                  onClick={submitFinalOffer}
                  className={`px-6 py-3 font-bold rounded-lg neon-button
                    ${!canSubmitOffer
                      ? "bg-gray-600 cursor-not-allowed"
                      : "bg-green-600"}
                    disabled:opacity-50`}
                >
                  {!canSubmitOffer ? `Status is ${TradeInStatusLabels[trade?.status]}` : "Submit Final Offer"}
                </button>
                <Button 
                  disabled={!canSubmitOffer || hasUnsetPrices || loading}
                  onClickFunction={submitFinalOffer}
                />
              </TradeInItemListWithPreview>
              </div>
            </section>
          )}
        </div>
      </div>
    </>
  );
};

export default UpdateTradeIn;
