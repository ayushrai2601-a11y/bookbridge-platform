const ExchangeRequest = require('../models/ExchangeRequest');
const { createNotification } = require('../config/libraryHelpers');

exports.getListings = async (req, res, next) => {
  try {
    const { search = '', category = '', status = 'available' } = req.query;
    const filter = { recordType: 'listing' };
    if (status && status !== 'all') filter.status = status;
    if (category && category !== 'all') filter.offeredBookCategory = category;
    if (search.trim()) {
      const escaped = String(search.trim()).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const re = { $regex: escaped, $options: 'i' };
      filter.$or = [
        { offeredBookTitle: re },
        { offeredBookAuthor: re },
        { wantedBookTitle: re },
      ];
    }

    const listings = await ExchangeRequest.find(filter)
      .populate('owner', 'name email avatar address')
      .sort({ createdAt: -1 });
    res.json({ listings });
  } catch (err) {
    next(err);
  }
};

exports.createListing = async (req, res, next) => {
  try {
    const {
      offeredBookTitle,
      offeredBookAuthor,
      offeredBookCategory,
      offeredBookCondition,
      offeredBookCover,
      offeredBookDescription,
      wantedBookTitle,
      location,
    } = req.body;

    const resolvedCover = req.file ? `/uploads/${req.file.filename}` : offeredBookCover || '';

    const listing = await ExchangeRequest.create({
      recordType: 'listing',
      owner: req.user._id,
      offeredBookTitle: offeredBookTitle.trim(),
      offeredBookAuthor: offeredBookAuthor.trim(),
      offeredBookCategory: offeredBookCategory || 'General',
      offeredBookCondition: offeredBookCondition || 'Good',
      offeredBookCover: resolvedCover,
      offeredBookDescription: offeredBookDescription || '',
      wantedBookTitle: wantedBookTitle || 'Open to offers',
      location: location || req.user.address || 'Community Hub',
      status: 'available',
    });

    const populated = await ExchangeRequest.findById(listing._id).populate('owner', 'name email avatar');
    res.status(201).json({ message: 'Book listed for exchange!', listing: populated });
  } catch (err) {
    next(err);
  }
};

exports.deleteListing = async (req, res, next) => {
  try {
    const listing = await ExchangeRequest.findById(req.params.id);
    if (!listing || listing.recordType !== 'listing') {
      return res.status(404).json({ message: 'Exchange listing not found.' });
    }
    const isOwner = String(listing.owner) === String(req.user._id);
    const isStaff = ['admin', 'librarian'].includes(req.user.role);
    if (!isOwner && !isStaff) {
      return res.status(403).json({ message: 'Not authorized to remove this listing.' });
    }

    await ExchangeRequest.findByIdAndUpdate(listing._id, { $set: { status: 'closed' } }, { new: true });
    await ExchangeRequest.updateMany(
      { recordType: 'request', listing: listing._id, status: 'pending' },
      { $set: { status: 'rejected' } }
    );
    res.json({ message: 'Exchange listing closed.' });
  } catch (err) {
    next(err);
  }
};

exports.sendExchangeRequest = async (req, res, next) => {
  try {
    const {
      listingId,
      requesterBookTitle,
      requesterBookAuthor,
      requesterBookCondition,
      requesterBookCover,
      message,
    } = req.body;

    const listing = await ExchangeRequest.findById(listingId);
    if (!listing || listing.recordType !== 'listing') {
      return res.status(404).json({ message: 'Exchange listing not found.' });
    }
    if (listing.status !== 'available') {
      return res.status(400).json({ message: 'This listing is no longer available for exchange.' });
    }
    if (String(listing.owner) === String(req.user._id)) {
      return res.status(400).json({ message: 'You cannot send an exchange request to your own listing.' });
    }

    const dup = await ExchangeRequest.findOne({
      recordType: 'request',
      listing: listing._id,
      requester: req.user._id,
      status: 'pending',
    });
    if (dup) {
      return res.status(400).json({ message: 'You already have a pending proposal on this listing.' });
    }

    const request = await ExchangeRequest.create({
      recordType: 'request',
      listing: listing._id,
      requester: req.user._id,
      recipient: listing.owner,
      requesterBookTitle: requesterBookTitle.trim(),
      requesterBookAuthor: (requesterBookAuthor || '').trim(),
      requesterBookCondition: requesterBookCondition || 'Good',
      requesterBookCover: requesterBookCover || '',
      message: message || '',
      status: 'pending',
    });

    await createNotification({
      user: listing.owner,
      type: 'exchange_request',
      title: 'New Exchange Request Received',
      message: `${req.user.name} offered "${requesterBookTitle}" in exchange for your "${listing.offeredBookTitle}".`,
      link: '/exchange',
    });

    const populated = await ExchangeRequest.findById(request._id)
      .populate('listing')
      .populate('requester', 'name email avatar')
      .populate('recipient', 'name email avatar');

    res.status(201).json({ message: 'Exchange request sent!', exchangeRequest: populated });
  } catch (err) {
    next(err);
  }
};

exports.getMyExchanges = async (req, res, next) => {
  try {
    const [myListings, incomingRequests, outgoingRequests] = await Promise.all([
      ExchangeRequest.find({ recordType: 'listing', owner: req.user._id }).sort({ createdAt: -1 }),
      ExchangeRequest.find({ recordType: 'request', recipient: req.user._id })
        .populate('listing', 'offeredBookTitle offeredBookAuthor offeredBookCondition status')
        .populate('requester', 'name email avatar')
        .sort({ createdAt: -1 }),
      ExchangeRequest.find({ recordType: 'request', requester: req.user._id })
        .populate('listing', 'offeredBookTitle offeredBookAuthor offeredBookCondition status')
        .populate('recipient', 'name email avatar')
        .sort({ createdAt: -1 }),
    ]);

    res.json({ myListings, incomingRequests, outgoingRequests });
  } catch (err) {
    next(err);
  }
};

exports.getAllExchanges = async (_req, res, next) => {
  try {
    const [listings, requests] = await Promise.all([
      ExchangeRequest.find({ recordType: 'listing' })
        .populate('owner', 'name email')
        .sort({ createdAt: -1 }),
      ExchangeRequest.find({ recordType: 'request' })
        .populate('listing', 'offeredBookTitle offeredBookAuthor')
        .populate('requester', 'name email')
        .populate('recipient', 'name email')
        .sort({ createdAt: -1 }),
    ]);
    res.json({ listings, requests });
  } catch (err) {
    next(err);
  }
};

exports.respondExchangeRequest = async (req, res, next) => {
  try {
    const { action } = req.body; // 'accept' | 'reject'
    if (!['accept', 'reject'].includes(action)) {
      return res.status(400).json({ message: 'Action must be accept or reject.' });
    }

    const swapReq = await ExchangeRequest.findById(req.params.id).populate(
      'listing',
      'offeredBookTitle status'
    );
    if (!swapReq || swapReq.recordType !== 'request') {
      return res.status(404).json({ message: 'Exchange request not found.' });
    }
    if (String(swapReq.recipient) !== String(req.user._id)) {
      return res.status(403).json({ message: 'Only the listing owner can respond to this request.' });
    }
    if (swapReq.status !== 'pending') {
      return res.status(400).json({ message: 'This exchange request has already been handled.' });
    }

    if (action === 'accept') {
      await ExchangeRequest.findByIdAndUpdate(
        swapReq._id,
        { $set: { status: 'accepted' } },
        { new: true }
      );
      const listingId = swapReq.listing?._id || swapReq.listing;
      await ExchangeRequest.findByIdAndUpdate(
        listingId,
        { $set: { status: 'exchanged' } },
        { new: true }
      );

      // Decline competing pending proposals
      const competing = await ExchangeRequest.find({
        recordType: 'request',
        listing: listingId,
        status: 'pending',
      });
      for (const other of competing) {
        if (String(other._id) !== String(swapReq._id)) {
          await ExchangeRequest.findByIdAndUpdate(
            other._id,
            { $set: { status: 'rejected' } },
            { new: true }
          );
          await createNotification({
            user: other.requester,
            type: 'exchange_rejected',
            title: 'Exchange Listing Closed',
            message: `Another swap offer for "${swapReq.listing?.offeredBookTitle || 'the book'}" was accepted.`,
            link: '/exchange',
          });
        }
      }

      await createNotification({
        user: swapReq.requester,
        type: 'exchange_accepted',
        title: 'Exchange Request Accepted!',
        message: `${req.user.name} accepted your swap offer ("${swapReq.requesterBookTitle}" for "${
          swapReq.listing?.offeredBookTitle || 'their book'
        }").`,
        link: '/exchange',
      });

      return res.json({ message: 'Exchange accepted! Competing offers have been closed.' });
    }

    await ExchangeRequest.findByIdAndUpdate(
      swapReq._id,
      { $set: { status: 'rejected' } },
      { new: true }
    );
    await createNotification({
      user: swapReq.requester,
      type: 'exchange_rejected',
      title: 'Exchange Request Declined',
      message: `${req.user.name} declined your swap proposal for "${
        swapReq.listing?.offeredBookTitle || 'the book'
      }".`,
      link: '/exchange',
    });

    res.json({ message: 'Exchange request rejected.' });
  } catch (err) {
    next(err);
  }
};
