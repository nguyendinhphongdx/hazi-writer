"use client"

import { useEffect, useState } from "react"
import { Eye, EyeOff, Save, Key, Cpu, Check } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { toast } from "sonner"
import { authApi } from "@/lib/api-client"
import { AI_MODELS } from "@/server/schemas/preferences.schema"

export default function SettingsPage() {
  const [provider, setProvider] = useState("google")
  const [model, setModel] = useState("gemini-2.0-flash")
  const [apiKey, setApiKey] = useState("")
  const [showKey, setShowKey] = useState(false)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    authApi.preferences.get().then((res: any) => {
      if (res.success && res.data) {
        setProvider(res.data.aiProvider ?? "google")
        setModel(res.data.aiModel ?? "gemini-2.0-flash")
        setApiKey(res.data.aiApiKey ?? "")
      }
      setLoading(false)
    })
  }, [])

  function handleProviderChange(p: string) {
    setProvider(p)
    const firstModel = AI_MODELS[p]?.models[0]?.value
    if (firstModel) setModel(firstModel)
  }

  async function handleSave() {
    setSaving(true)
    const res = await authApi.preferences.update({ aiProvider: provider, aiModel: model, aiApiKey: apiKey })
    if (res.success) toast.success("Preferences saved")
    else toast.error(res.error?.message ?? "Failed to save")
    setSaving(false)
  }

  const providerModels = AI_MODELS[provider]?.models ?? []
  const maskedKey = apiKey ? apiKey.slice(0, 8) + "..." + apiKey.slice(-4) : ""

  if (loading) {
    return (
      <div className="space-y-6 max-w-2xl">
        <div className="h-8 w-32 bg-gray-200 rounded animate-pulse" />
        <Card><CardContent className="pt-6 space-y-4">
          <div className="h-10 bg-gray-100 rounded animate-pulse" />
          <div className="h-10 bg-gray-100 rounded animate-pulse" />
          <div className="h-10 bg-gray-100 rounded animate-pulse" />
        </CardContent></Card>
      </div>
    )
  }

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-2xl font-bold">Settings</h1>
        <p className="text-gray-500 text-sm">Configure your AI provider for content generation</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Cpu className="h-5 w-5 text-indigo-600" />
            AI Provider Configuration
          </CardTitle>
          <p className="text-sm text-gray-500">
            Choose your AI provider and model. Your API key is stored securely and used only for your content generation.
          </p>
        </CardHeader>
        <CardContent className="space-y-5">
          {/* Provider */}
          <div className="space-y-2">
            <Label className="text-sm font-medium">Provider</Label>
            <div className="grid grid-cols-3 gap-3">
              {Object.entries(AI_MODELS).map(([key, config]) => (
                <button
                  key={key}
                  onClick={() => handleProviderChange(key)}
                  className={`relative flex flex-col items-center gap-1.5 rounded-xl border-2 p-4 transition-all ${
                    provider === key
                      ? "border-indigo-500 bg-indigo-50"
                      : "border-gray-200 hover:border-gray-300 bg-white"
                  }`}
                >
                  {provider === key && (
                    <div className="absolute top-2 right-2">
                      <Check className="h-4 w-4 text-indigo-600" />
                    </div>
                  )}
                  <span className="text-sm font-medium">{config.label}</span>
                  <Badge variant="outline" className="text-xs">
                    {config.models.length} models
                  </Badge>
                </button>
              ))}
            </div>
          </div>

          {/* Model */}
          <div className="space-y-2">
            <Label className="text-sm font-medium">Model</Label>
            <Select value={model} onValueChange={setModel}>
              <SelectTrigger>
                <SelectValue placeholder="Select a model" />
              </SelectTrigger>
              <SelectContent>
                {providerModels.map((m) => (
                  <SelectItem key={m.value} value={m.value}>
                    {m.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* API Key */}
          <div className="space-y-2">
            <Label className="text-sm font-medium flex items-center gap-2">
              <Key className="h-3.5 w-3.5" />
              API Key
            </Label>
            <div className="relative">
              <Input
                type={showKey ? "text" : "password"}
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                placeholder={`Enter your ${AI_MODELS[provider]?.label ?? provider} API key`}
                className="pr-10 font-mono text-sm h-11"
              />
              <button
                type="button"
                onClick={() => setShowKey(!showKey)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                {showKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            {apiKey && !showKey && (
              <p className="text-xs text-gray-400 font-mono">{maskedKey}</p>
            )}
            <p className="text-xs text-gray-400">
              {provider === "google" && "Get your key at console.cloud.google.com"}
              {provider === "openai" && "Get your key at platform.openai.com/api-keys"}
              {provider === "anthropic" && "Get your key at console.anthropic.com"}
              {". If empty, the system default key will be used (if available)."}
            </p>
          </div>

          {/* Save */}
          <div className="pt-2">
            <Button onClick={handleSave} disabled={saving} className="bg-indigo-600 hover:bg-indigo-700">
              <Save className="h-4 w-4 mr-2" />
              {saving ? "Saving..." : "Save Preferences"}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
