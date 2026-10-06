import metroTicket from './metroTicket.js';
import fruitStall from './fruitStall.js';
import askDirections from './askDirections.js';
import orderLunch from './orderLunch.js';
import playBall from './playBall.js';
import buyCoffee from './buyCoffee.js';
import planRoute from './planRoute.js';
import eatXiaolongbao from './eatXiaolongbao.js';
import findPhone from './findPhone.js';
import takePhoto from './takePhoto.js';
import chestnuts from './chestnuts.js';
import tellTime from './tellTime.js';
import bubbleTea from './bubbleTea.js';
import towerTickets from './towerTickets.js';
import towerView from './towerView.js';
import maglevTicket from './maglevTicket.js';
import checkIn from './checkIn.js';
import farewell from './farewell.js';
import compoundGate from './compoundGate.js';
import familyDinner from './familyDinner.js';
import meetLili from './meetLili.js';
import grandpaStory from './grandpaStory.js';
import liliLost from './liliLost.js';
import pharmacy from './pharmacy.js';
import oldPhoto from './oldPhoto.js';
import rentRoom from './rentRoom.js';
import grandpaBreakfast from './grandpaBreakfast.js';
import clothesShop from './clothesShop.js';
import birthdayCake from './birthdayCake.js';
import taxiRide from './taxiRide.js';
import birthdayParty from './birthdayParty.js';
import wetMarket from './wetMarket.js';
import cookEggs from './cookEggs.js';
import grandpaWechat from './grandpaWechat.js';
import bikePass from './bikePass.js';
import airportWelcome from './airportWelcome.js';
import kittenOffer from './kittenOffer.js';
import catShop from './catShop.js';
import { SIDE_QUESTS, sideTask } from '../../story/sideQuests.js';

export const TASKS = Object.fromEntries(
  [
    metroTicket, fruitStall, askDirections, orderLunch, playBall, buyCoffee, planRoute, eatXiaolongbao, findPhone, takePhoto,
    chestnuts, tellTime, bubbleTea, towerTickets, towerView, maglevTicket, checkIn, farewell,
    compoundGate, familyDinner, meetLili, grandpaStory, liliLost, pharmacy, oldPhoto, rentRoom, grandpaBreakfast,
    clothesShop, birthdayCake, taxiRide, birthdayParty, wetMarket, cookEggs, grandpaWechat, bikePass, airportWelcome, kittenOffer, ...catShop,
    ...SIDE_QUESTS.map(sideTask),
  ].map((t) => [t.id, t]),
);

export const TASK_LABELS = {
  airport_welcome: '🛬 Welcome to Shanghai',
  kitten_offer: '🐱 Three little kittens',
  metro_ticket: '🎫 Metro ticket',
  fruit_stall: '🍎 Fruit stall',
  ask_directions: '🗺️ Directions',
  order_lunch: '🍜 Lunch',
  play_ball: '🏀 Basketball',
  buy_coffee: '☕ Coffee',
  plan_route: '🚇 Transfer route',
  eat_xiaolongbao: '🥟 Soup dumplings',
  find_phone: '📞 Missing phone',
  take_photo: '📸 Photo favour',
  chestnuts: '🌰 Chestnuts',
  tell_time: '🕒 Telling the time',
  bubble_tea: '🧋 Bubble tea',
  tower_tickets: '🎟️ Tower tickets',
  tower_view: '🏙️ 118th floor',
  maglev_ticket: '🚄 Maglev ticket',
  check_in: '🧳 Check-in',
  farewell: '👋 Farewell',
  compound_gate: '🚪 Compound gate',
  family_dinner: '🥟 Dinner at 小李’s',
  meet_lili: '✈️ Meeting 丽丽',
  grandpa_story: '👴 爷爷’s stories',
  lili_lost: '📞 丽丽 is lost',
  pharmacy: '💊 Pharmacy',
  old_photo: '🖼️ The old photo',
  rent_room: '🔑 Renting a room',
  grandpa_breakfast: '🥢 Breakfast with 爷爷',
  clothes_shop: '🎁 Birthday present',
  birthday_cake: '🎂 Birthday cake',
  taxi_ride: '🚕 Taxi ride',
  birthday_party: '🎉 小李’s party',
  wet_market: '🍅 Wet market',
  cook_eggs: '🍳 Cooking with 爷爷',
  grandpa_wechat: '💬 Liaoliao for 爷爷',
  bike_pass: '🚲 Bike pass',
};
for (const q of SIDE_QUESTS) TASK_LABELS[`side_${q.id}`] = `${q.icon} ${q.title}`;
