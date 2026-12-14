import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";

import {
  getTradeInByIdAdmin,
  submitFinalOfferFromAdmin,
  updateTradeInItemFinalValue,
  updateTradeStatus,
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

  // Status update state
  const [selectedStatus, setSelectedStatus] = useState("");
  const [adminNote, setAdminNote] = useState("");
  const [statusUpdating, setStatusUpdating] = useState(false);
  const [statusError, setStatusError] = useState("");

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

    setFinalValues(map);
  }, [trade]);

  // Sync status dropdown to current trade status whenever trade reloads
  useEffect(() => {
    if (!trade) return;
    setSelectedStatus(trade.status);
    setAdminNote(""); // don't carry a stale note across reloads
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

  // Update trade status
  const handleStatusUpdate = async () => {
    const statusValue = Number(selectedStatus);
    if (Number.isNaN(statusValue) || statusValue === trade.status) return;

    setStatusError("");
    try {
      setStatusUpdating(true);
      await updateTradeStatus(trade.id, statusValue, adminNote);
      await loadTrade();
    } catch (err) {
      setStatusError(err.message || "Failed to update status.");
    } finally {
      setStatusUpdating(false);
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

                {trade.adminNote && (
                  <p className="text-gray-400 mt-2 text-sm">
                    <strong>Admin Note:</strong> {trade.adminNote}
                  </p>
                )}

                {/* Status update controls */}
                <div className="mt-4 pt-4 border-t border-gray-800 space-y-3">
                  <div className="flex items-center gap-3 flex-wrap">
                    <select
                      value={selectedStatus}
                      onChange={(e) => setSelectedStatus(e.target.value)}
                      disabled={statusUpdating}
                      className="bg-gray-800 border border-gray-700 text-white rounded-lg px-3 py-2"
                    >
                      {Object.entries(TradeInStatusLabels).map(([value, label]) => (
                        <option key={value} value={value}>
                          {label}
                        </option>
                      ))}
                    </select>

                    {/* <button
                      onClick={handleStatusUpdate}
                      disabled={statusUpdating || Number(selectedStatus) === trade.status}
                      className="px-4 py-2 font-bold rounded-lg neon-button bg-purple-600 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {statusUpdating ? "Updating..." : "Update Status"}
                    </button> */}

                    <Button
                      onClickFunction={handleStatusUpdate}
                      buttonDisable={statusUpdating || Number(selectedStatus) === trade.status}     
                      text={'Change Status'}
                      type="none"              
                    />
                  </div>

                  <input
                    type="text"
                    placeholder="Admin note (optional)"
                    value={adminNote}
                    onChange={(e) => setAdminNote(e.target.value)}
                    disabled={statusUpdating}
                    className="w-full bg-gray-800 border border-gray-700 text-white rounded-lg px-3 py-2 text-sm"
                  />

                  {statusError && <p className="text-red-500">{statusError}</p>}
                </div>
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
                {/* <button
                  disabled={!canSubmitOffer || hasUnsetPrices || loading}
                  onClick={submitFinalOffer}
                  className={`px-6 py-3 font-bold rounded-lg neon-button
                    ${!canSubmitOffer
                      ? "bg-gray-600 cursor-not-allowed"
                      : "bg-green-600"}
                    disabled:opacity-50`}
                >
                  {!canSubmitOffer ? `Status is ${TradeInStatusLabels[trade?.status]}` : "Submit Final Offer"}
                </button> */}
                <Button 
                  buttonDisable={!canSubmitOffer || hasUnsetPrices || loading}
                  onClickFunction={submitFinalOffer}
                  type="submit"
                  text={"Submit Final Offer"}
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