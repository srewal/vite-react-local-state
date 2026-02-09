import { useState } from "react"
import { useSyncProviders } from "./hooks/useSyncProviders"
import "./App.css"

const App = () => {
  const [selectedWallet, setSelectedWallet] =
    useState<EIP6963ProviderDetail | null>(null)

  const [userAccount, setUserAccount] = useState<string>("")
  const [errorMessage, setErrorMessage] = useState("")

  const providers = useSyncProviders()

  const clearError = () => setErrorMessage("")
  const setError = (error: string) => setErrorMessage(error)
  const isError = !!errorMessage

  // Display a readable user address
  const formatAddress = (addr: string) => {
    if (!addr) return ""
    return `${addr.slice(0, 6)}...${addr.slice(-4)}`
  }

  const handleConnect = async (
    providerWithInfo: EIP6963ProviderDetail
  ) => {
    try {
      const accounts = (await providerWithInfo.provider.request({
        method: "eth_requestAccounts",
      })) as string[]

      setSelectedWallet(providerWithInfo)
      setUserAccount(accounts[0])
    } catch (error) {
      console.error(error)
      const mmError = error as MMError
      setError(`Code: ${mmError.code}\nError Message: ${mmError.message}`)
    }
  }

  return (
    <div className="App">
      <h2>Wallets Detected:</h2>

      <div className="providers">
        {providers.length > 0 ? (
          providers.map((provider) => (
            <button
              key={provider.info.uuid}
              onClick={() => handleConnect(provider)}
            >
              <img
                src={provider.info.icon}
                alt={provider.info.name}
                width={32}
              />
              <div>{provider.info.name}</div>
            </button>
          ))
        ) : (
          <div>No Announced Wallet Providers</div>
        )}
      </div>

      <hr />

      <h2>{userAccount ? "Wallet Selected" : "No Wallet Selected"}</h2>

      {userAccount && selectedWallet && (
        <div className="selectedWallet">
          <img
            src={selectedWallet.info.icon}
            alt={selectedWallet.info.name}
            width={32}
          />
          <div>{selectedWallet.info.name}</div>
          <div>({formatAddress(userAccount)})</div>
        </div>
      )}

      {isError && (
        <div
          className="mmError"
          style={{ backgroundColor: "brown", cursor: "pointer" }}
          onClick={clearError}
        >
          <strong>Error:</strong>
          <pre>{errorMessage}</pre>
        </div>
      )}
    </div>
  )
}

export default App
