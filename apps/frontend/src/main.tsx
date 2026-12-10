import React from 'react'
import ReactDOM from 'react-dom/client'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { BrowserRouter } from 'react-router-dom'
import { I18nProvider } from './i18n'
import App from './App'
import './index.css'

class RootErrorBoundary extends React.Component<
    { children: React.ReactNode },
    { error: Error | null }
> {
    constructor(props: { children: React.ReactNode }) {
        super(props)
        this.state = { error: null }
    }

    static getDerivedStateFromError(error: Error) {
        return { error }
    }

    render() {
        if (this.state.error) {
            return (
                <div className="flex min-h-screen items-center justify-center bg-slate-50 p-4">
                    <div className="w-full max-w-md rounded-2xl border border-rose-200 bg-white p-5 text-slate-900 shadow-sm">
                        <h1 className="text-base font-bold text-rose-700">Không thể hiển thị trang</h1>
                        <p className="mt-2 text-sm text-slate-600">{this.state.error.message}</p>
                        <button
                            type="button"
                            onClick={() => window.location.reload()}
                            className="mt-4 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white"
                        >
                            Tải lại trang
                        </button>
                    </div>
                </div>
            )
        }
        return this.props.children
    }
}

const queryClient = new QueryClient({
    defaultOptions: {
        queries: {
            staleTime: 1000 * 60 * 5, // 5 minutes
            retry: (failureCount, error: any) => {
                const status = error?.response?.status;
                if ([400, 401, 403, 404, 409, 429].includes(status)) return false;
                return failureCount < 1;
            },
            refetchOnWindowFocus: false,
        },
    },
})

ReactDOM.createRoot(document.getElementById('root')!).render(
    <React.StrictMode>
        <RootErrorBoundary>
            <QueryClientProvider client={queryClient}>
                <BrowserRouter>
                    <I18nProvider>
                        <App />
                    </I18nProvider>
                </BrowserRouter>
            </QueryClientProvider>
        </RootErrorBoundary>
    </React.StrictMode>,
)

