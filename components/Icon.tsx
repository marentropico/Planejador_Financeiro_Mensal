import React from 'react';
import { TruckIcon } from './icons/TruckIcon';
import { VideoCameraIcon } from './icons/VideoCameraIcon';
import { GlobeAltIcon } from './icons/GlobeAltIcon';
import { SparklesIcon } from './icons/SparklesIcon';
import { ShoppingCartIcon } from './icons/ShoppingCartIcon';
import { CreditCardIcon } from './icons/CreditCardIcon';
import { GiftIcon } from './icons/GiftIcon';
import { AcademicCapIcon } from './icons/AcademicCapIcon';
import { WrenchScrewdriverIcon } from './icons/WrenchScrewdriverIcon';
import { BuildingStorefrontIcon } from './icons/BuildingStorefrontIcon';
import { QuestionMarkCircleIcon } from './icons/QuestionMarkCircleIcon';
import { HomeIcon } from './icons/HomeIcon';
import { BanknotesIcon } from './icons/BanknotesIcon';
import { BriefcaseIcon } from './icons/BriefcaseIcon';
import { ReceiptTaxIcon } from './icons/ReceiptTaxIcon';
import { HeartIcon } from './icons/HeartIcon';
import { ArrowTrendingUpIcon } from './icons/ArrowTrendingUpIcon';
import { TagIcon } from './icons/TagIcon';
import { ArrowUturnLeftIcon } from './icons/ArrowUturnLeftIcon';
import { ScaleIcon } from './icons/ScaleIcon';
import { TrophyIcon } from './icons/TrophyIcon';

interface IconProps {
    name: string | undefined;
    className?: string;
}

const iconMap: { [key: string]: React.FC<React.SVGProps<SVGSVGElement>> } = {
    truck: TruckIcon,
    video: VideoCameraIcon,
    globe: GlobeAltIcon,
    sparkles: SparklesIcon,
    cart: ShoppingCartIcon,
    card: CreditCardIcon,
    gift: GiftIcon,
    academic: AcademicCapIcon,
    wrench: WrenchScrewdriverIcon,
    store: BuildingStorefrontIcon,
    home: HomeIcon,
    banknotes: BanknotesIcon,
    briefcase: BriefcaseIcon,
    'receipt-tax': ReceiptTaxIcon,
    heart: HeartIcon,
    'arrow-trending-up': ArrowTrendingUpIcon,
    tag: TagIcon,
    'arrow-uturn-left': ArrowUturnLeftIcon,
    scale: ScaleIcon,
    trophy: TrophyIcon,
};

export const Icon: React.FC<IconProps> = ({ name, className }) => {
    if (!name) {
        return <QuestionMarkCircleIcon className={className} />;
    }
    const IconComponent = iconMap[name];
    return IconComponent ? <IconComponent className={className} /> : <QuestionMarkCircleIcon className={className} />;
};