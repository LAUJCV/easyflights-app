import {
    FacebookShareButton,
    FacebookIcon,
    WhatsappShareButton,
    WhatsappIcon,
    LinkedinShareButton,
    LinkedinIcon,
    TwitterShareButton,
    TwitterIcon
} from 'react-share';

import '../styles/ShareModal.css'
import { useState } from 'react';

export const ShareModal = ({ show, onClose, product }) => {

    const [copied, setCopied] = useState(false);
    const [message, setMessage] = useState('');

    if (!show || !product) {
        return null;
    }


    const shareUrl = `http://localhost:3000/products/${product.id}`
    const title = `${product.name} - ${product.description}`;

    const handleCopy = () => {
        navigator.clipboard.writeText(shareUrl).then(() => {
            setCopied(true);
            setTimeout(() => setCopied(false), 4000)
        })
    }

    return (
        <div className='share-overlay'>
            <div className='share-modal'>
                <h4 className='title-share-product' >Compartir producto</h4>
                <img src={`http://localhost:8080${product.images?.[0]?.url}`} alt="{product.name}" />
                <p>{product.description}</p>
                <textarea
                    placeholder="Escribe un mensaje..."
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    rows={4}
                    className='custom-message-box'
                />
                <div className='share-buttons'>
                    <FacebookShareButton url={shareUrl} quote={title} className='share-buttons'>
                        <FacebookIcon size={40} round />
                    </FacebookShareButton>
                    <WhatsappShareButton url={shareUrl} quote={title} className='share-buttons'>
                        <WhatsappIcon size={40} round />
                    </WhatsappShareButton>
                    <TwitterShareButton url={shareUrl} quote={title} className='share-buttons'>
                        <TwitterIcon size={40} round />
                    </TwitterShareButton>
                    <LinkedinShareButton url={shareUrl} quote={title} className='share-buttons'>
                        <LinkedinIcon size={40} round />
                    </LinkedinShareButton>
                </div>
                <button onClick={onClose} className='close-share-button' >Cerrar</button>
                <button onClick={handleCopy} className={`copy-link-button ${copied ? 'copied' : ''}`}>
                    {copied ? '¡Copiado!' : 'Copiar enlace'}
                </button>
            </div>
        </div>
    )
}