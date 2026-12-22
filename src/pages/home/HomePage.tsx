import { useEffect, useRef, useState } from 'react'
import quinaLogo from '../../assets/quina-logo.svg'
import { allExportFileName, buildExportFile } from '../../domain/configExport'
import { listConfigs } from '../../storage/db'
import styles from './HomePage.module.css'

const TOAST_DURATION_MS = 2500
/** 後継サービス。移行先として案内する */
const QUINA_URL = 'https://quina.poker/'

/** JSON をファイルとしてダウンロードさせる。ライブラリを使わず Blob + a[download] で行う */
function downloadJson(filename: string, data: unknown) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = filename
  anchor.click()
  URL.revokeObjectURL(url)
}

/** トップページ。サービス終了に伴い、Quina への移行案内と設定のエクスポートだけを提供する */
export default function HomePage() {
  const [toast, setToast] = useState<string | null>(null)
  const toastTimer = useRef<number | undefined>(undefined)

  useEffect(() => () => window.clearTimeout(toastTimer.current), [])

  const showToast = (message: string) => {
    window.clearTimeout(toastTimer.current)
    setToast(message)
    toastTimer.current = window.setTimeout(() => setToast(null), TOAST_DURATION_MS)
  }

  const handleExportAll = async () => {
    const all = await listConfigs()
    if (all.length === 0) {
      showToast('エクスポートする設定がありません')
      return
    }
    downloadJson(allExportFileName(), buildExportFile(all))
    showToast(`${all.length} 件の設定をエクスポートしました`)
  }

  return (
    <main className={styles.page}>
      <p className={styles.message}>
        これまでご利用いただき、ありがとうございました。
        <br />
        トーナメント設定は Quina で取り込めます。
      </p>
      <div className={styles.flow}>
        <button
          type="button"
          className={styles.exportButton}
          onClick={() => void handleExportAll()}
        >
          トーナメント設定をエクスポート
        </button>
        <span className={styles.arrow} aria-hidden="true">
          ↓
        </span>
        <a className={styles.logoLink} href={QUINA_URL} target="_blank" rel="noopener noreferrer">
          <img className={styles.logo} src={quinaLogo} alt="Quina" />
        </a>
      </div>
      {toast && (
        <div className={styles.toast} role="status">
          <span className={styles.toastIcon}>ℹ</span>
          {toast}
        </div>
      )}
    </main>
  )
}
