import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { FaStar, FaCoins, FaLock, FaCheck } from 'react-icons/fa';
import { RewardsStore } from '../../services/RewardsStore';
import { GamificationService } from '../../services/GamificationService';
import { useChildAccount } from '../../context/useChildAccount';
import { Link } from 'react-router-dom';

const RewardsStoreComponent = () => {
  const { childId } = useChildAccount();
  const [activeTab, setActiveTab] = useState('avatars');
  const [rewards, setRewards] = useState({});
  const [gamState, setGamState] = useState({ stars: 0, coins: 0 });
  const [purchasedItems, setPurchasedItems] = useState([]);
  const [activeThemeId, setActiveThemeId] = useState(null);
  const [message, setMessage] = useState('');
  const messageTimer = useRef(null);

  useEffect(() => {
    setRewards(RewardsStore.getAllRewards());
    if (!childId) {
      setGamState({ stars: 0, coins: 0 });
      setPurchasedItems([]);
      setActiveThemeId(null);
      return;
    }
    setGamState(GamificationService.getState(childId));
    setPurchasedItems(RewardsStore.getPurchasedItems(childId));
    setActiveThemeId(RewardsStore.getActiveTheme(childId));
  }, [childId]);

  useEffect(() => () => window.clearTimeout(messageTimer.current), []);

  const showMessage = (nextMessage) => {
    setMessage(nextMessage);
    window.clearTimeout(messageTimer.current);
    messageTimer.current = window.setTimeout(() => setMessage(''), 3000);
  };

  const syncRewards = () => {
    setGamState(GamificationService.getState(childId));
    setPurchasedItems(RewardsStore.getPurchasedItems(childId));
    setActiveThemeId(RewardsStore.getActiveTheme(childId));
  };

  const handlePurchase = (itemId) => {
    if (!childId) {
      showMessage('Choose a learner before shopping.');
      return;
    }
    const result = RewardsStore.purchaseItem(childId, itemId);

    if (result.success) {
      syncRewards();
    }
    showMessage(result.message);
  };

  const handleActivateTheme = (itemId) => {
    if (!RewardsStore.activateTheme(childId, itemId)) {
      showMessage('Buy this theme before applying it.');
      return;
    }
    setActiveThemeId(itemId);
    showMessage('Theme applied! Your learning space has a new look.');
  };

  const isPurchased = (item) => RewardsStore.isOwned(childId, item.id)
    || purchasedItems.includes(item.id);

  const RewardCard = ({ item }) => {
    const purchased = isPurchased(item);

    return (
      <motion.div
        whileHover={{ scale: 1.02 }}
        className="bg-gray-700 text-white rounded-lg p-4 flex flex-col items-center"
      >
        <div className="text-4xl mb-2">{item.icon || '🎁'}</div>
        <h3 className="font-bold text-center mb-2">{item.name}</h3>
        {item.description && (
          <p className="text-xs text-gray-200 mb-2 text-center">{item.description}</p>
        )}
        <div className="flex items-center gap-1 mb-3">
          <FaStar className="text-yellow-400" />
          <span>{item.price} stars</span>
        </div>

        {item.type === 'theme' && purchased ? (
          <button
            type="button"
            onClick={() => handleActivateTheme(item.id)}
            aria-pressed={activeThemeId === item.id}
            className={`px-4 py-2 rounded-lg font-semibold ${
              activeThemeId === item.id
                ? 'bg-green-700 text-white'
                : 'bg-purple-600 hover:bg-purple-700 text-white'
            }`}
          >
            {activeThemeId === item.id ? 'Applied' : 'Apply theme'}
          </button>
        ) : purchased ? (
          <div className="flex flex-col items-center gap-2 text-green-300">
            <span className="flex items-center gap-2"><FaCheck /> Owned</span>
            {item.type === 'avatar' && <Link to="/profile" className="text-xs underline">Choose avatar</Link>}
            {item.type === 'sticker' && <Link to="/stickers" className="text-xs underline">Decorate a page</Link>}
          </div>
        ) : (
          <button
            type="button"
            onClick={() => handlePurchase(item.id)}
            disabled={!childId || gamState.stars < item.price}
            aria-label={`Buy ${item.name} for ${item.price} stars`}
            className={`px-4 py-2 rounded-lg flex items-center gap-2 ${
              childId && gamState.stars >= item.price
                ? 'bg-purple-600 hover:bg-purple-700 text-white'
                : 'bg-gray-600 cursor-not-allowed'
            }`}
          >
            {gamState.stars < item.price && <FaLock />}
            Buy Now
          </button>
        )}
      </motion.div>
    );
  };

  return (
    <div className="space-y-4">
      {/* Currency Display */}
      <div className="flex justify-center gap-6 p-4 bg-gray-800 rounded-lg">
        <div className="flex items-center gap-2">
          <FaStar className="text-yellow-400 text-xl" />
          <span className="text-xl font-bold">{gamState.stars} Stars</span>
        </div>
        <div className="flex items-center gap-2">
          <FaCoins className="text-amber-400 text-xl" />
          <span className="text-xl font-bold">{gamState.coins} Coins</span>
        </div>
      </div>

      {message && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-3 bg-purple-600 text-white rounded-lg text-center"
          role="status"
        >
          {message}
        </motion.div>
      )}

      {/* Tab Navigation */}
      <div className="flex gap-2">
        {['avatars', 'themes', 'stickers'].map(tab => (
          <button
            key={tab}
            type="button"
            onClick={() => setActiveTab(tab)}
            aria-pressed={activeTab === tab}
            className={`flex-1 py-2 rounded-lg capitalize ${
              activeTab === tab ? 'bg-purple-600 text-white' : 'bg-gray-700 text-gray-100'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Rewards Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {rewards[activeTab]?.map(item => (
          <RewardCard key={item.id} item={item} />
        ))}
      </div>
    </div>
  );
};

export default RewardsStoreComponent;