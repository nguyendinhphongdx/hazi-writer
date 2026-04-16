"use client"

import { useState } from "react"
import { Volume2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import HanziWriterComponent from "@/components/hanzi-writer-component"
import { useSpeech } from "@/hooks/use-speech"

interface CharacterCardProps {
  char: string
  pinyin: string
  meaning: string
}

export function CharacterCard({ char, pinyin, meaning }: CharacterCardProps) {
  const [showWriter, setShowWriter] = useState(false)
  const { speakChinese, isSupported } = useSpeech()

  return (
    <div className="bg-white rounded-xl border p-4 text-center space-y-2">
      {showWriter ? (
        <div className="flex justify-center">
          <HanziWriterComponent character={char} size={140} autoSpeakOnAnimation={false} />
        </div>
      ) : (
        <button
          onClick={() => setShowWriter(true)}
          className="block mx-auto text-6xl font-bold hover:text-blue-600 transition-colors py-2"
          title="Click to see stroke animation"
        >
          {char}
        </button>
      )}

      <div className="flex items-center justify-center gap-2">
        <span className="text-lg text-blue-600 font-medium">{pinyin}</span>
        {isSupported && (
          <Button variant="ghost" size="sm" className="h-7 w-7 p-0" onClick={() => speakChinese(char)}>
            <Volume2 className="h-3.5 w-3.5" />
          </Button>
        )}
      </div>
      <p className="text-sm text-gray-500">{meaning}</p>

      {!showWriter && (
        <button
          onClick={() => setShowWriter(true)}
          className="text-xs text-blue-500 hover:underline"
        >
          Show stroke order
        </button>
      )}
    </div>
  )
}
