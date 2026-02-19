"use client";

import type { LocationPin } from "@/lib/types";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  FileJson,
  MapPin,
  Upload,
} from "lucide-react";
import { useCallback, useState } from "react";

interface FileUploadProps {
  onDataLoaded: (pins: LocationPin[]) => void;
}

interface ParseResult {
  pins: LocationPin[];
  warnings: string[];
}

function parseJSON(raw: unknown[]): ParseResult {
  const pins: LocationPin[] = [];
  const warnings: string[] = [];

  raw.forEach((item, index) => {
    if (typeof item !== "object" || item === null) {
      warnings.push(`Row ${index + 1}: skipped (not an object)`);
      return;
    }
    const obj = item as Record<string, unknown>;
    const rawLat = obj.lat ?? obj.latitude ?? obj.Lat ?? obj.Latitude;
    const rawLng =
      obj.lng ??
      obj.lon ??
      obj.long ??
      obj.longitude ??
      obj.Lng ??
      obj.Longitude;
    const lat = rawLat != null ? Number(rawLat) : NaN;
    const lng = rawLng != null ? Number(rawLng) : NaN;

    if (isNaN(lat) || isNaN(lng) || !isFinite(lat) || !isFinite(lng)) {
      warnings.push(`Row ${index + 1}: skipped (missing or invalid lat/lng)`);
      return;
    }

    pins.push({
      id: String(obj.id ?? `pin-${index}`),
      name: String(obj.name ?? obj.Name ?? ""),
      businessName: String(
        obj.businessName ??
          obj.business_name ??
          obj.company ??
          obj.Company ??
          "",
      ),
      address: String(obj.address ?? obj.Address ?? ""),
      lat,
      lng,
    });
  });

  return { pins, warnings };
}

export function FileUpload({ onDataLoaded }: FileUploadProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState("");
  const [preview, setPreview] = useState<ParseResult | null>(null);
  const [fileName, setFileName] = useState("");

  const processFile = useCallback((file: File) => {
    setError("");
    setPreview(null);

    if (!file.name.endsWith(".json")) {
      setError("Please upload a .json file");
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const content = JSON.parse(e.target?.result as string);
        const raw: unknown[] = Array.isArray(content) ? content : [content];
        const result = parseJSON(raw);

        if (result.pins.length === 0) {
          setError(
            "No valid location records found. Make sure your JSON contains lat/lng fields.",
          );
          return;
        }

        setFileName(file.name);
        setPreview(result);
      } catch {
        setError(
          "Invalid JSON file. Please check the file format and try again.",
        );
      }
    };
    reader.readAsText(file);
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      const file = e.dataTransfer.files[0];
      if (file) processFile(file);
    },
    [processFile],
  );

  const handleFileInput = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) processFile(file);
    },
    [processFile],
  );

  return (
    <div className="flex-1 bg-slate-950 flex items-center justify-center p-6">
      <div className="w-full max-w-2xl animate-fade-in">
        <div className="text-center mb-8">
          <h2 className="text-2xl font-bold text-white tracking-tight">
            Load Your Data
          </h2>
          <p className="text-slate-400 mt-2">
            Upload a JSON file with location data to visualize on the map
          </p>
        </div>

        {!preview ? (
          <>
            <label
              onDragEnter={() => setIsDragging(true)}
              onDragLeave={() => setIsDragging(false)}
              onDragOver={(e) => e.preventDefault()}
              onDrop={handleDrop}
              className={`relative flex flex-col items-center justify-center w-full h-64 rounded-2xl border-2 border-dashed cursor-pointer transition-all duration-200 ${
                isDragging
                  ? "border-cyan-400 bg-cyan-500/10 scale-[1.02]"
                  : "border-slate-600 hover:border-slate-500 bg-slate-900 hover:bg-slate-800/80"
              }`}
            >
              <input
                type="file"
                accept=".json"
                className="absolute inset-0 opacity-0 cursor-pointer"
                onChange={handleFileInput}
              />
              <div
                className={`flex items-center justify-center w-16 h-16 rounded-2xl mb-4 transition-colors ${
                  isDragging ? "bg-cyan-500/20" : "bg-slate-800"
                }`}
              >
                {isDragging ? (
                  <FileJson className="w-8 h-8 text-cyan-400" />
                ) : (
                  <Upload className="w-8 h-8 text-slate-400" />
                )}
              </div>
              <p className="text-white font-medium text-lg">
                {isDragging
                  ? "Drop your file here"
                  : "Drag & drop your JSON file"}
              </p>
              <p className="text-slate-500 text-sm mt-1">
                or{" "}
                <span className="text-cyan-400 font-medium">
                  browse to upload
                </span>
              </p>
            </label>

            {error && (
              <div className="flex items-start gap-3 mt-4 p-4 bg-red-500/10 border border-red-500/30 rounded-xl text-red-400 text-sm animate-fade-in">
                <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <div className="mt-6 p-4 bg-slate-900 rounded-xl border border-slate-800">
              <p className="text-slate-400 text-xs font-medium uppercase tracking-wider mb-3">
                Expected JSON format
              </p>
              <pre className="text-slate-300 text-xs font-mono leading-relaxed overflow-x-auto">
                {`[
  {
    "name": "Jane Smith",
    "businessName": "Acme Corp",
    "address": "123 Main St, City, State 12345",
    "lat": 37.7749,
    "lng": -122.4194
  }
]`}
              </pre>
            </div>
          </>
        ) : (
          <div className="bg-slate-900 rounded-2xl border border-slate-800 overflow-hidden animate-fade-in">
            <div className="flex items-center gap-3 p-5 border-b border-slate-800">
              <div className="flex items-center justify-center w-10 h-10 bg-green-500/20 rounded-xl">
                <CheckCircle2 className="w-5 h-5 text-green-400" />
              </div>
              <div>
                <p className="text-white font-semibold">{fileName}</p>
                <p className="text-slate-400 text-sm">
                  File parsed successfully
                </p>
              </div>
            </div>

            <div className="p-5 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="p-4 bg-slate-800 rounded-xl">
                  <div className="flex items-center gap-2 text-cyan-400 mb-1">
                    <MapPin className="w-4 h-4" />
                    <span className="text-xs font-medium uppercase tracking-wider">
                      Locations
                    </span>
                  </div>
                  <p className="text-2xl font-bold text-white">
                    {preview.pins.length.toLocaleString()}
                  </p>
                </div>
                <div className="p-4 bg-slate-800 rounded-xl">
                  <div className="flex items-center gap-2 text-amber-400 mb-1">
                    <AlertCircle className="w-4 h-4" />
                    <span className="text-xs font-medium uppercase tracking-wider">
                      Skipped
                    </span>
                  </div>
                  <p className="text-2xl font-bold text-white">
                    {preview.warnings.length}
                  </p>
                </div>
              </div>

              <div className="space-y-1.5">
                <p className="text-slate-400 text-xs font-medium uppercase tracking-wider">
                  Preview
                </p>
                <div className="space-y-1.5 max-h-40 overflow-y-auto">
                  {preview.pins.slice(0, 4).map((pin) => (
                    <div
                      key={pin.id}
                      className="flex items-center gap-3 p-3 bg-slate-800 rounded-lg"
                    >
                      <div className="w-1.5 h-1.5 rounded-full bg-cyan-400 flex-shrink-0" />
                      <div className="min-w-0">
                        <p className="text-white text-sm font-medium truncate">
                          {pin.businessName || pin.name || "Unnamed"}
                        </p>
                        <p className="text-slate-400 text-xs truncate">
                          {pin.address}
                        </p>
                      </div>
                    </div>
                  ))}
                  {preview.pins.length > 4 && (
                    <p className="text-slate-500 text-xs pl-3">
                      +{preview.pins.length - 4} more locations
                    </p>
                  )}
                </div>
              </div>
            </div>

            <div className="p-5 border-t border-slate-800 flex gap-3">
              <button
                onClick={() => setPreview(null)}
                className="flex-1 py-2.5 border border-slate-700 text-slate-300 hover:text-white hover:border-slate-600 rounded-xl text-sm font-medium transition-colors"
              >
                Choose different file
              </button>
              <button
                onClick={() => onDataLoaded(preview.pins)}
                className="flex-1 py-2.5 bg-cyan-500 hover:bg-cyan-600 text-white rounded-xl text-sm font-semibold flex items-center justify-center gap-2 transition-colors shadow-lg shadow-cyan-500/20"
              >
                Open Map
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
