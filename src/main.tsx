import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';

// 注意：不启用 StrictMode。其开发期双次挂载会重复触发旁白朗读与音频副作用，
// 导致同一句话被念两遍；本应用音频副作用较重，关闭以保证预览与生产行为一致。
ReactDOM.createRoot(document.getElementById('root')!).render(<App />);
